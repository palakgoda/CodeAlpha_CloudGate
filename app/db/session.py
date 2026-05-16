import os
import firebase_admin
from firebase_admin import credentials, firestore
from dotenv import load_dotenv

load_dotenv()

# Path to your Firebase service account key
# In production, you can set this env var to the path of the JSON file
CRED_PATH = os.getenv("FIREBASE_SERVICE_ACCOUNT")

def init_db():
    """
    Initializes the Firestore client.
    """
    try:
        # Check if already initialized to avoid errors on reload
        if not firebase_admin._apps:
            if CRED_PATH and os.path.exists(CRED_PATH):
                cred = credentials.Certificate(CRED_PATH)
                firebase_admin.initialize_app(cred)
            else:
                # If running on Google Cloud Run, it uses the default service account automatically
                firebase_admin.initialize_app()
        
        db = firestore.client()
        print("[SUCCESS] Firestore Database Connected")
        return db
    except Exception as e:
        print(f"[ERROR] Failed to connect to Firestore: {e}")
        return None

# Create a global db instance
db = init_db()