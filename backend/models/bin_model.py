from database.db import get_db_connection


def create_bin(data):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO bins (bin_name, location, latitude, longitude, status)
    VALUES (?, ?, ?, ?, ?)
    """, (
        data["bin_name"],
        data["location"],
        data.get("latitude"),
        data.get("longitude"),
        data.get("status", "Empty")
    ))

    conn.commit()
    conn.close()


def get_all_bins():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM bins")
    bins = cursor.fetchall()
    conn.close()
    return bins


def get_bin_by_id(bin_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM bins WHERE id = ?", (bin_id,))
    bin_row = cursor.fetchone()
    conn.close()
    return bin_row


def update_bin_status(bin_id, status):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    UPDATE bins SET status = ?, last_updated = CURRENT_TIMESTAMP
    WHERE id = ?
    """, (status, bin_id))

    conn.commit()
    conn.close()

def get_map_bins_admin():
    """
    Admin map view — all bins, with assigned worker name via LEFT JOIN.
    Returns NULL for assigned_worker if bin is unassigned.
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    SELECT
        b.id,
        b.bin_name,
        b.location,
        b.latitude,
        b.longitude,
        b.status,
        strftime('%Y-%m-%d %H:%M:%S', b.last_updated, 'localtime') as last_updated,
        u.username as assigned_worker
    FROM bins b
    LEFT JOIN user_bins ub ON b.id = ub.bin_id
    LEFT JOIN users u ON ub.user_id = u.id
    ORDER BY b.id
    """)

    bins = cursor.fetchall()
    conn.close()
    return bins


def get_map_bins_worker(user_id):
    """
    Worker map view — only bins assigned to this worker.
    assigned_worker is always this worker's own name.
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    SELECT
        b.id,
        b.bin_name,
        b.location,
        b.latitude,
        b.longitude,
        b.status,
        strftime('%Y-%m-%d %H:%M:%S', b.last_updated, 'localtime') as last_updated,
        u.username as assigned_worker
    FROM bins b
    JOIN user_bins ub ON b.id = ub.bin_id
    JOIN users u ON ub.user_id = u.id
    WHERE ub.user_id = ?
    ORDER BY b.id
    """, (user_id,))

    bins = cursor.fetchall()
    conn.close()
    return bins