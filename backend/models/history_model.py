from database.db import get_db_connection


def add_history(bin_id, fill_percentage):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO bin_history (bin_id, fill_percentage)
    VALUES (?, ?)
    """, (bin_id, fill_percentage))

    conn.commit()
    conn.close()


def get_recent_activity(user_id=None, role="admin", limit=5):
    conn = get_db_connection()
    cursor = conn.cursor()

    if role == "admin":
        # Admin sees all activity
        cursor.execute("""
        SELECT bh.id, bh.bin_id, bh.fill_percentage,
               strftime('%Y-%m-%d %H:%M:%S', bh.recorded_at, 'localtime') as recorded_at,
               b.bin_name
        FROM bin_history bh
        JOIN bins b ON bh.bin_id = b.id
        ORDER BY bh.recorded_at DESC
        LIMIT ?
        """, (limit,))
    else:
        # Worker sees only their assigned bins — SECURITY FIX
        cursor.execute("""
        SELECT bh.id, bh.bin_id, bh.fill_percentage,
               strftime('%Y-%m-%d %H:%M:%S', bh.recorded_at, 'localtime') as recorded_at,
               b.bin_name
        FROM bin_history bh
        JOIN bins b ON bh.bin_id = b.id
        JOIN user_bins ub ON bh.bin_id = ub.bin_id
        WHERE ub.user_id = ?
        ORDER BY bh.recorded_at DESC
        LIMIT ?
        """, (user_id, limit))

    data = cursor.fetchall()
    conn.close()
    return data


def get_trend_data(user_id=None, role="admin"):
    conn = get_db_connection()
    cursor = conn.cursor()

    if role == "admin":
        # Admin: top 5 most active bins, no AVG — actual values, localtime, with date
        cursor.execute("""
        SELECT strftime('%d-%m %H:%M', recorded_at, 'localtime') as time,
               fill_percentage as fill,
               b.bin_name
        FROM bin_history bh
        JOIN bins b ON bh.bin_id = b.id
        WHERE bh.bin_id IN (
            SELECT bin_id FROM bin_history
            GROUP BY bin_id
            ORDER BY COUNT(*) DESC
            LIMIT 5
        )
        ORDER BY bh.recorded_at ASC
        LIMIT 20
        """)
    else:
        # Worker: only their assigned bins
        cursor.execute("""
        SELECT strftime('%d-%m %H:%M', recorded_at, 'localtime') as time,
               fill_percentage as fill,
               b.bin_name
        FROM bin_history bh
        JOIN bins b ON bh.bin_id = b.id
        JOIN user_bins ub ON bh.bin_id = ub.bin_id
        WHERE ub.user_id = ?
        ORDER BY bh.recorded_at ASC
        LIMIT 20
        """, (user_id,))

    data = cursor.fetchall()
    conn.close()
    return data