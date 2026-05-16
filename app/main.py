from fastapi import FastAPI, HTTPException
from app.core.security import EncryptionEngine, sqli_validator_middleware
from app.db.session import init_db
from app.routes import auth
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os

# Initialize database on startup
init_db()

app = FastAPI(title="CloudGate Secure Gateway")

# Serve Static Files (Frontend)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST_DIR = os.path.join(BASE_DIR, "dist")

if os.path.exists(DIST_DIR):
    app.mount("/assets", StaticFiles(directory=os.path.join(DIST_DIR, "assets")), name="static")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Added this line below your init_db() call
app.include_router(auth.router)

@app.get("/")
def root():
    index_path = os.path.join(DIST_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {
        "message": "CloudGate API is Live",
        "detail": f"Frontend not found at {index_path}. Check deployment."
    }

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "engine": "AES-256-GCM Ready"}

@app.get("/api/test-encryption")
def test_encryption(text: str = "VeritasCore_Secure_Access"):
    """
    A temporary DevOps route to verify your encryption engine is working.
    """
    try:
        encrypted = EncryptionEngine.encrypt(text)
        decrypted = EncryptionEngine.decrypt(encrypted)
        return {
            "original": text,
            "encrypted_payload": encrypted,
            "decrypted_verify": decrypted,
            "match": text == decrypted
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/{full_path:path}")
async def serve_frontend(full_path: str):
    index_path = os.path.join(DIST_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"detail": "Catch-all: Frontend not built."}