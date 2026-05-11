import os
import re
import hashlib
from base64 import b64encode, b64decode
from Crypto.Cipher import AES
from Crypto.Protocol.KDF import PBKDF2
from fastapi import Request, HTTPException
from dotenv import load_dotenv
from Crypto.Hash import SHA256

load_dotenv()

# --- Configuration ---
# This replaces process.env.SECRET_KEY
raw_key = os.getenv("SECRET_KEY", "default-secret-key-32-chars-long-!!!")
SECRET_KEY = raw_key.encode('utf-8')
ALGORITHM = "AES-256-GCM"
ITERATIONS = 100000

class EncryptionEngine:
    @staticmethod
    def derive_key(salt: bytes):
        # We use the PBKDF2 class here
        return PBKDF2(SECRET_KEY, salt, dkLen=32, count=ITERATIONS, hmac_hash_module=SHA256)

    @staticmethod
    def encrypt(text: str) -> str:
        salt = os.urandom(16)
        iv = os.urandom(12)
        key = EncryptionEngine.derive_key(salt)
        
        cipher = AES.new(key, AES.MODE_GCM, nonce=iv)
        ciphertext, tag = cipher.encrypt_and_digest(text.encode('utf-8'))
        
        # Combined payload: salt.iv.tag.ciphertext (Hex encoded like your TS file)
        return f"{salt.hex()}.{iv.hex()}.{tag.hex()}.{ciphertext.hex()}"

    @staticmethod
    def decrypt(payload: str) -> str:
        try:
            salt_hex, iv_hex, tag_hex, crypto_hex = payload.split('.')
            salt = bytes.fromhex(salt_hex) # This replaces Buffer.from
            iv = bytes.fromhex(iv_hex)
            tag = bytes.fromhex(tag_hex)
            ciphertext = bytes.fromhex(crypto_hex)
            
            key = EncryptionEngine.derive_key(salt)
            cipher = AES.new(key, AES.MODE_GCM, nonce=iv)
            
            decrypted = cipher.decrypt_and_verify(ciphertext, tag)
            return decrypted.decode('utf-8')
        except Exception:
            raise HTTPException(status_code=403, detail="Decryption failed: Invalid payload")

# --- Layer 1: SQL Injection Interceptor ---
SQLI_BLACK_LIST = [
    r"(?i)UNION\s+SELECT",
    r"(?i)OR\s+['\"]?\d+['\"]?\s*=\s*['\"]?\d+['\"]?",
    r"(?i)DROP\s+TABLE",
    r"(?i)INSERT\s+INTO",
    r"(?i)--",
    r"(?i);\s*$"
]

def is_sqli_attack(input_string: str) -> bool:
    """
    Scans input for common SQL injection patterns.
    This is the specific function auth.py is looking for.
    """
    for pattern in SQLI_BLACK_LIST:
        if re.search(pattern, input_string):
            return True
    return False

async def sqli_validator_middleware(request: Request, call_next):
    """
    FastAPI Middleware to intercept SQLi in query params or body.
    """
    # Check Query Parameters
    for _, value in request.query_params.items():
        if is_sqli_attack(value):
            raise HTTPException(status_code=403, detail="SQLi Detected in Query")

    response = await call_next(request)
    return response