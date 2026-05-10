from flask import Blueprint, jsonify, request
from utils.auth_middleware import token_required
from services.alert_service import (
    fetch_alerts,
    fetch_preview,
    fetch_unread_count,
    read_alert,
    remove_alert,
)

alert_bp = Blueprint("alerts", __name__)


@alert_bp.route("/", methods=["GET"])
@token_required
def get_alerts():
    data = fetch_alerts(request.user)
    return jsonify(data)


@alert_bp.route("/preview", methods=["GET"])
@token_required
def preview():
    data = fetch_preview(request.user)
    return jsonify(data)


@alert_bp.route("/unread-count", methods=["GET"])
@token_required
def unread_count():
    count = fetch_unread_count(request.user)
    return jsonify({"count": count})


@alert_bp.route("/read/<int:alert_id>", methods=["PUT"])
@token_required
def mark_read(alert_id):
    # Pass current user's id — only THIS user's read state changes
    user_id = request.user["user_id"]
    res, status = read_alert(alert_id, user_id)
    return jsonify(res), status


@alert_bp.route("/<int:alert_id>", methods=["DELETE"])
@token_required
def delete(alert_id):
    res, status = remove_alert(alert_id)
    return jsonify(res), status