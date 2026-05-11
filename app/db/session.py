import sqlite3
import os
from dotenv import load_dotenv

load_dotenv()

# Get DB URL from .env, default to a local file
DB_PATH = os.getenv("DB_URL", "cloudgate.sqlite").replace("sqlite:///./", "")

def get_db_connection():
    """
    Creates a connection to the SQLite database.
    In a real DevOps environment, this would handle connection pooling.
    """
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row  # This allows us to access columns by name
    return conn

def init_db():
    """
    Initializes the database schema.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create the capability_codes table
    # We store the ENCRYPTED payload, never the raw data.
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS capability_codes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            identifier TEXT UNIQUE NOT NULL,
            encrypted_payload TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()
    print(f"Database initialized at {DB_PATH}")