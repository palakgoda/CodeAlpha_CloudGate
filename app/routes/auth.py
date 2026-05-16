from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.core.security import EncryptionEngine, is_sqli_attack
from app.db.session import db
from firebase_admin import firestore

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
        # Encrypt the data (Layer 2 logic remains the same)
        encrypted_val = EncryptionEngine.encrypt(payload.secret_data)
        
        # --- NEW FIRESTORE LOGIC ---
        # We use the 'identifier' as the Document ID for uniqueness
        doc_ref = db.collection("capability_codes").document(payload.identifier)
        
        # Check if it exists manually since Firestore 'set' overwrites by default
        if doc_ref.get().exists:
             raise HTTPException(status_code=400, detail="Identifier already exists.")

        doc_ref.set({
            "identifier": payload.identifier,
            "encrypted_payload": encrypted_val,
            "created_at": firestore.SERVER_TIMESTAMP # Uses server-side time
        })
        
        return {"status": "success", "message": f"Capability '{payload.identifier}' secured in Cloud Storage."}

    except Exception as e:
        print(f"[ERROR] Registration Failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal Server Error during encryption.")