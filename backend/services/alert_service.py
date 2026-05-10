from models.alert_model import (
    get_all_alerts,
    get_alerts_for_worker,
    get_preview_alerts,
    get_unread_count,
    mark_alert_read,
    delete_alert,
)


def fetch_alerts(user):
    user_id = user["user_id"]
    if user["role"] == "admin":
        data = get_all_alerts(user_id)
    else:
        data = get_alerts_for_worker(user_id)
    return [dict(a) for a in data]


def fetch_preview(user):
    user_id = user["user_id"]
    role = user["role"]
    data = get_preview_alerts(user_id=user_id, role=role)
    return [dict(a) for a in data]


def fetch_unread_count(user):
    user_id = user["user_id"]
    role = user["role"]
    return get_unread_count(user_id=user_id, role=role)


def read_alert(alert_id, user_id):
    # Per-user — only marks read for THIS user, others unaffected
    mark_alert_read(alert_id, user_id)
    return {"message": "Marked as read"}, 200


def remove_alert(alert_id):
    delete_alert(alert_id)
    return {"message": "Alert deleted"}, 200