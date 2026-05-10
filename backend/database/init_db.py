from database.db import get_db_connection

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS bins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bin_name TEXT NOT NULL,
        location TEXT NOT NULL,
        latitude REAL,
        longitude REAL,
        status TEXT DEFAULT 'Empty',
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_bins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        bin_id INTEGER UNIQUE,
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(bin_id) REFERENCES bins(id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS bin_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bin_id INTEGER,
        fill_percentage INTEGER,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(bin_id) REFERENCES bins(id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bin_id INTEGER,
        message TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(bin_id) REFERENCES bins(id)
    )
    """)

    # FIX — per-user read tracking
    # Each user marks alerts read independently
    # alert stays in DB for everyone — only this user's read state changes
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS alert_reads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        alert_id INTEGER,
        user_id INTEGER,
        read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(alert_id) REFERENCES alerts(id),
        FOREIGN KEY(user_id) REFERENCES users(id),
        UNIQUE(alert_id, user_id)
    )
    """)

    conn.commit()
    conn.close()