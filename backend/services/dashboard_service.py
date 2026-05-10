from database.db import get_db_connection
from models.history_model import get_recent_activity, get_trend_data


def get_stats(user):
    conn = get_db_connection()
    cursor = conn.cursor()

    if user["role"] == "admin":
        cursor.execute("SELECT COUNT(*) FROM bins")
        total = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM bins WHERE status='Full'")
        full = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM bins WHERE status='Half'")
        half = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM bins WHERE status='Empty'")
        empty = cursor.fetchone()[0]

    else:
        user_id = user["user_id"]

        cursor.execute("""
        SELECT COUNT(*) FROM bins b
        JOIN user_bins ub ON b.id = ub.bin_id
        WHERE ub.user_id = ?
        """, (user_id,))
        total = cursor.fetchone()[0]

        cursor.execute("""
        SELECT COUNT(*) FROM bins b
        JOIN user_bins ub ON b.id = ub.bin_id
        WHERE ub.user_id = ? AND b.status = 'Full'
        """, (user_id,))
        full = cursor.fetchone()[0]

        cursor.execute("""
        SELECT COUNT(*) FROM bins b
        JOIN user_bins ub ON b.id = ub.bin_id
        WHERE ub.user_id = ? AND b.status = 'Half'
        """, (user_id,))
        half = cursor.fetchone()[0]

        cursor.execute("""
        SELECT COUNT(*) FROM bins b
        JOIN user_bins ub ON b.id = ub.bin_id
        WHERE ub.user_id = ? AND b.status = 'Empty'
        """, (user_id,))
        empty = cursor.fetchone()[0]

    conn.close()
    return {"total": total, "full": full, "half": half, "empty": empty}


def get_activity(user):
    role = user["role"]
    user_id = user.get("user_id") if role == "worker" else None
    data = get_recent_activity(user_id=user_id, role=role)
    return [dict(d) for d in data]


def get_trend(user):
    role = user["role"]
    user_id = user.get("user_id") if role == "worker" else None
    data = get_trend_data(user_id=user_id, role=role)
    return [dict(d) for d in data]