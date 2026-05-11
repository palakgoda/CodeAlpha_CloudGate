from fastapi import FastAPI, HTTPException
from app.core.security import EncryptionEngine, sqli_validator_middleware
from app.db.session import init_db
from app.routes import auth
import os

# Initialize database on startup
init_db()

app = FastAPI(title="CloudGate Secure Gateway")

# Added this line below your init_db() call
app.include_router(auth.router)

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