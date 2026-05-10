from database.db import get_db_connection


def create_alert(bin_id, message):
    """
    Create alert only if no active alert exists for this bin.
    No duplicate alerts for the same bin.
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    # Check existing alert for this bin (no status column — use alert_reads absence)
    cursor.execute("""
    SELECT id FROM alerts WHERE bin_id = ?
    ORDER BY created_at DESC LIMIT 1
    """, (bin_id,))
    existing = cursor.fetchone()

    # If recent alert exists (within last 30 min), skip
    if existing:
        cursor.execute("""
        SELECT COUNT(*) FROM alerts
        WHERE bin_id = ? AND created_at > datetime('now', '-30 minutes')
        """, (bin_id,))
        recent = cursor.fetchone()[0]
        if recent > 0:
            conn.close()
            return None

    cursor.execute("""
    INSERT INTO alerts (bin_id, message)
    VALUES (?, ?)
    """, (bin_id, message))

    conn.commit()
    alert_id = cursor.lastrowid
    conn.close()
    return alert_id


def resolve_alerts(bin_id):
    """Delete all alerts for a bin when it is emptied."""
    conn = get_db_connection()
    cursor = conn.cursor()

    # Get alert ids first so we can clean alert_reads too
    cursor.execute("SELECT id FROM alerts WHERE bin_id = ?", (bin_id,))
    ids = [row[0] for row in cursor.fetchall()]

    if ids:
        placeholders = ",".join("?" * len(ids))
        cursor.execute(f"DELETE FROM alert_reads WHERE alert_id IN ({placeholders})", ids)
        cursor.execute(f"DELETE FROM alerts WHERE id IN ({placeholders})", ids)

    conn.commit()
    conn.close()


def _build_alert_query(extra_where="", params=(), user_id=None):
    """
    Helper — returns alerts with per-user read status.
    status = 'read' if current user has a row in alert_reads, else 'unread'.
    """
    user_param = (user_id,) if user_id is not None else ()

    query = f"""
    SELECT a.id, a.bin_id, a.message,
           strftime('%Y-%m-%d %H:%M:%S', a.created_at, 'localtime') as created_at,
           b.bin_name,
           CASE WHEN ar.id IS NOT NULL THEN 'read' ELSE 'unread' END as status
    FROM alerts a
    JOIN bins b ON a.bin_id = b.id
    LEFT JOIN alert_reads ar ON a.id = ar.alert_id AND ar.user_id = ?
    {extra_where}
    ORDER BY a.created_at DESC
    """
    return query, user_param + params


def get_all_alerts(user_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    query, params = _build_alert_query(user_id=user_id)
    cursor.execute(query, params)
    data = cursor.fetchall()
    conn.close()
    return data


def get_alerts_for_worker(user_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    query, params = _build_alert_query(
        extra_where="JOIN user_bins ub ON a.bin_id = ub.bin_id WHERE ub.user_id = ?",
        params=(user_id,),
        user_id=user_id
    )
    cursor.execute(query, params)
    data = cursor.fetchall()
    conn.close()
    return data


def get_preview_alerts(user_id, role="admin"):
    """Latest 3 unread alerts for this specific user."""
    conn = get_db_connection()
    cursor = conn.cursor()

    if role == "admin":
        cursor.execute("""
        SELECT a.id, a.bin_id, a.message,
               strftime('%Y-%m-%d %H:%M:%S', a.created_at, 'localtime') as created_at,
               b.bin_name, 'unread' as status
        FROM alerts a
        JOIN bins b ON a.bin_id = b.id
        WHERE a.id NOT IN (
            SELECT alert_id FROM alert_reads WHERE user_id = ?
        )
        ORDER BY a.created_at DESC
        LIMIT 3
        """, (user_id,))
    else:
        cursor.execute("""
        SELECT a.id, a.bin_id, a.message,
               strftime('%Y-%m-%d %H:%M:%S', a.created_at, 'localtime') as created_at,
               b.bin_name, 'unread' as status
        FROM alerts a
        JOIN bins b ON a.bin_id = b.id
        JOIN user_bins ub ON a.bin_id = ub.bin_id
        WHERE ub.user_id = ?
          AND a.id NOT IN (
            SELECT alert_id FROM alert_reads WHERE user_id = ?
          )
        ORDER BY a.created_at DESC
        LIMIT 3
        """, (user_id, user_id))

    data = cursor.fetchall()
    conn.close()
    return data


def get_unread_count(user_id, role="admin"):
    conn = get_db_connection()
    cursor = conn.cursor()

    if role == "admin":
        cursor.execute("""
        SELECT COUNT(*) FROM alerts
        WHERE id NOT IN (
            SELECT alert_id FROM alert_reads WHERE user_id = ?
        )
        """, (user_id,))
    else:
        cursor.execute("""
        SELECT COUNT(*) FROM alerts a
        JOIN user_bins ub ON a.bin_id = ub.bin_id
        WHERE ub.user_id = ?
          AND a.id NOT IN (
            SELECT alert_id FROM alert_reads WHERE user_id = ?
          )
        """, (user_id, user_id))

    count = cursor.fetchone()[0]
    conn.close()
    return count


def mark_alert_read(alert_id, user_id):
    """
    Insert into alert_reads for this user only.
    Other users' read state is completely unaffected.
    UNIQUE(alert_id, user_id) prevents duplicates.
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT OR IGNORE INTO alert_reads (alert_id, user_id)
    VALUES (?, ?)
    """, (alert_id, user_id))

    conn.commit()
    conn.close()


def delete_alert(alert_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    # Clean reads first due to FK
    cursor.execute("DELETE FROM alert_reads WHERE alert_id = ?", (alert_id,))
    cursor.execute("DELETE FROM alerts WHERE id = ?", (alert_id,))
    conn.commit()
    conn.close()