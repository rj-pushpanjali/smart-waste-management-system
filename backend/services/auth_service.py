from models.user_model import create_user, get_user_by_username
from utils.hash_utils import hash_password, check_password
from utils.jwt_utils import generate_token

def register_user(data):
    username = data["username"]
    password = data["password"]
    role = data["role"]

    existing_user = get_user_by_username(username)
    if existing_user:
        return {"error": "User already exists"}, 400

    hashed_password = hash_password(password)
    create_user(username, hashed_password, role)

    return {"message": "User registered successfully"}, 201


def login_user(data):
    username = data["username"]
    password = data["password"]

    user = get_user_by_username(username)
    if not user:
        return {"error": "Invalid credentials"}, 401

    if not check_password(password, user["password_hash"]):
        return {"error": "Invalid credentials"}, 401

    token = generate_token(user)

    return {
        "token": token,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "role": user["role"]
        }
    }, 200