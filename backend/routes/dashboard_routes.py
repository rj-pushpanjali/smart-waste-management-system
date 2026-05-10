from flask import Blueprint, jsonify, request
from utils.auth_middleware import token_required
from services.dashboard_service import get_stats, get_activity, get_trend

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/stats", methods=["GET"])
@token_required
def stats():
    data = get_stats(request.user)
    return jsonify(data)


@dashboard_bp.route("/activity", methods=["GET"])
@token_required
def activity():
    data = get_activity(request.user)
    return jsonify(data)


@dashboard_bp.route("/trend", methods=["GET"])
@token_required
def trend():
    data = get_trend(request.user)
    return jsonify(data)