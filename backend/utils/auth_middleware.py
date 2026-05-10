from functools import wraps
from flask import request, jsonify
from utils.jwt_utils import decode_token


def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None

        # Get token from header
        if "Authorization" in request.headers:
            try:
                token = request.headers["Authorization"].split(" ")[1]
            except:
                return jsonify({"error": "Invalid token format"}), 401

        if not token:
            return jsonify({"error": "Token missing"}), 401

        data = decode_token(token)

        if not data:
            return jsonify({"error": "Invalid token"}), 401

        request.user = data
        return f(*args, **kwargs)

    return decorated


def role_required(role):
    def wrapper(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            if request.user.get("role") != role:
                return jsonify({"error": "Unauthorized"}), 403
            return f(*args, **kwargs)
        return decorated
    return wrapper