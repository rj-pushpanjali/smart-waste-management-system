from models.bin_model import create_bin, get_all_bins, update_bin_status, get_bin_by_id, get_map_bins_admin, get_map_bins_worker
from models.user_bin_model import assign_bin, get_bins_by_user
from models.user_model import get_all_workers
from models.history_model import add_history
from models.alert_model import create_alert, resolve_alerts

STATUS_TO_FILL = {
    "Empty": 0,
    "Half": 50,
    "Full": 100
}


def add_bin(data):
    create_bin(data)
    return {"message": "Bin added successfully"}, 201


def fetch_all_bins():
    bins = get_all_bins()
    return [dict(b) for b in bins]


def fetch_my_bins(user_id):
    bins = get_bins_by_user(user_id)
    return [dict(b) for b in bins]


def assign_bin_to_user(data):
    assign_bin(data["user_id"], data["bin_id"])
    return {"message": "Bin assigned successfully"}, 200


def update_status(bin_id, data, socketio=None):
    status = data["status"]

    update_bin_status(bin_id, status)

    fill = STATUS_TO_FILL.get(status, 0)
    add_history(bin_id, fill)

    # Get bin name for alert message
    bin_row = get_bin_by_id(bin_id)
    bin_name = bin_row["bin_name"] if bin_row else f"Bin {bin_id}"
    last_updated = bin_row["last_updated"] if bin_row else None

    # Emit bin_updated so MapView updates marker color in real time
    if socketio:
        socketio.emit("bin_updated", {
            "bin_id": bin_id,
            "status": status,
            "last_updated": last_updated,
        })

    alert_id = None

    if status == "Full":
        # Create alert — no duplicate (handled in create_alert)
        alert_id = create_alert(bin_id, f"🚨 {bin_name} is FULL and needs immediate collection!")

    elif fill >= 80:
        # Half-full warning threshold
        alert_id = create_alert(bin_id, f"⚠️ {bin_name} is nearly full ({fill}%). Schedule collection soon.")

    elif status == "Empty":
        # Auto-resolve all unread alerts when bin is emptied
        resolve_alerts(bin_id)
        if socketio:
            socketio.emit("alert_resolved", {"bin_id": bin_id})

    # Emit new alert via WebSocket if one was created
    if alert_id and socketio:
        socketio.emit("new_alert", {
            "id": alert_id,
            "bin_id": bin_id,
            "bin_name": bin_name,
            "message": f"🚨 {bin_name} is FULL!" if status == "Full" else f"⚠️ {bin_name} is nearly full!",
            "status": "unread"
        })

    return {"message": "Status updated"}, 200


def fetch_map_data(user):
    """
    Role-aware map data fetch.
    Admin → all bins with assigned worker.
    Worker → only their assigned bins.
    Both responses include the assigned_worker field for the popup.
    """
    if user["role"] == "admin":
        bins = get_map_bins_admin()
    else:
        bins = get_map_bins_worker(user["user_id"])

    return [dict(b) for b in bins]


def fetch_workers():
    users = get_all_workers()
    return [dict(u) for u in users]