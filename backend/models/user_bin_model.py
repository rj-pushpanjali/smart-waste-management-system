from database.db import get_db_connection


def assign_bin(user_id, bin_id):
    """
    Assign a bin to a worker.
    ON CONFLICT(bin_id): if bin already assigned to anyone,
    reassign it to the new worker — no crash, industry-level handling.
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO user_bins (user_id, bin_id)
    VALUES (?, ?)
    ON CONFLICT(bin_id) DO UPDATE SET user_id = excluded.user_id
    """, (user_id, bin_id))

    conn.commit()
    conn.close()


def get_bins_by_user(user_id):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    SELECT b.* FROM bins b
    JOIN user_bins ub ON b.id = ub.bin_id
    WHERE ub.user_id = ?
    """, (user_id,))

    bins = cursor.fetchall()
    conn.close()
    return bins