from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.core.security import EncryptionEngine, is_sqli_attack
from app.db.session import get_db_connection

router = APIRouter(prefix="/auth", tags=["Security"])

class CapabilityRequest(BaseModel):
    identifier: str
    secret_data: str

@router.post("/register-capability")
async def register_capability(payload: CapabilityRequest):
    # --- LAYER 1: SQLi Interception ---
    if is_sqli_attack(payload.identifier) or is_sqli_attack(payload.secret_data):
        # We log this (in a real app, this would go to Cloud Logging/Sentinel)
        print(f"[SECURITY ALERT] SQLi attempted on identifier: {payload.identifier}")
        raise HTTPException(status_code=403, detail="Security Breach Detected: Forbidden patterns found.")

    # --- LAYER 2: Encryption & Parameterization ---
    try:
        # Encrypt the data
        encrypted_val = EncryptionEngine.encrypt(payload.secret_data)
        
        # Save to DB using Parameterized Query (?) to prevent SQLi at execution level
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO capability_codes (identifier, encrypted_payload) VALUES (?, ?)",
            (payload.identifier, encrypted_val)
        )
        conn.commit()
        conn.close()
        
        return {"status": "success", "message": f"Capability '{payload.identifier}' secured."}
    except Exception as e:
        print(f"[ERROR] Registration Failed: {str(e)}")
        if "UNIQUE constraint failed" in str(e):
            raise HTTPException(status_code=400, detail="Identifier already exists.")
        raise HTTPException(status_code=500, detail="Internal Server Error during encryption.")