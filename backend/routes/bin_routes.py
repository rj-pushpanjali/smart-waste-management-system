from flask import Blueprint, request, jsonify
from services.bin_service import (
    add_bin,
    fetch_all_bins,
    fetch_my_bins,
    fetch_map_data,
    assign_bin_to_user,
    update_status,
    fetch_workers,
)
from utils.auth_middleware import token_required, role_required

bin_bp = Blueprint("bins", __name__)


def init_bin_routes(socketio):
    """Call this from app.py to inject socketio into routes."""

    @bin_bp.route("/map-data", methods=["GET"])
    @token_required
    def get_map_data_route():
        """
        Role-aware map endpoint.
        Admin → all bins + assigned worker name.
        Worker → only assigned bins + own name.
        No separate @role_required — both roles are served here.
        """
        data = fetch_map_data(request.user)
        return jsonify(data)

    @bin_bp.route("/add", methods=["POST"])
    @token_required
    @role_required("admin")
    def add_bin_route():
        data = request.get_json()
        res, status = add_bin(data)
        return jsonify(res), status

    @bin_bp.route("/all", methods=["GET"])
    @token_required
    @role_required("admin")
    def get_all_bins_route():
        bins = fetch_all_bins()
        return jsonify(bins)

    @bin_bp.route("/assign", methods=["POST"])
    @token_required
    @role_required("admin")
    def assign_bin_route():
        data = request.get_json()
        res, status = assign_bin_to_user(data)
        return jsonify(res), status

    @bin_bp.route("/workers", methods=["GET"])
    @token_required
    @role_required("admin")
    def get_workers_route():
        users = fetch_workers()
        return jsonify(users)

    @bin_bp.route("/my-bins", methods=["GET"])
    @token_required
    @role_required("worker")
    def get_my_bins_route():
        user_id = request.user["user_id"]
        bins = fetch_my_bins(user_id)
        return jsonify(bins)

    @bin_bp.route("/update/<int:bin_id>", methods=["PUT"])
    @token_required
    @role_required("worker")
    def update_bin_route(bin_id):
        data = request.get_json()
        # Pass socketio so alert can be emitted in real time
        res, status = update_status(bin_id, data, socketio=socketio)
        return jsonify(res), status

    return bin_bp