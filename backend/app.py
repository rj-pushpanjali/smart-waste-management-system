from flask import Flask
from flask_cors import CORS
from flask_socketio import SocketIO
from config import Config
from database.init_db import init_db
from routes.auth_routes import auth_bp
from routes.bin_routes import bin_bp, init_bin_routes
from routes.dashboard_routes import dashboard_bp
from routes.alert_routes import alert_bp

# SocketIO instance — imported by any module that needs to emit
socketio = SocketIO(cors_allowed_origins="*")


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app)

    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(dashboard_bp, url_prefix="/api/dashboard")
    app.register_blueprint(alert_bp, url_prefix="/api/alerts")

    # Bin routes need socketio injected for real-time alert emit
    init_bin_routes(socketio)
    app.register_blueprint(bin_bp, url_prefix="/api/bins")

    socketio.init_app(app)
    init_db()

    return app


if __name__ == "__main__":
    app = create_app()
    # Use socketio.run instead of app.run for WebSocket support
    socketio.run(app, debug=True, port=5000)