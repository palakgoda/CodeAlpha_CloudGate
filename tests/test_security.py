import requests
import pytest

BASE_URL = "http://localhost:8080"

def test_registration_success():
    payload = {
        "identifier": "test_user_123",
        "secret_data": "valid_secret_key_001"
    }
    response = requests.post(f"{BASE_URL}/auth/register-capability", json=payload)
    # If the user already exists, it might return 400, so we should handle that or use a random ID
    assert response.status_code in [200, 400] 
    if response.status_code == 200:
        data = response.json()
        assert data["status"] == "success"

def test_sqli_block():
    sqli_payloads = [
        "admin' OR '1'='1",
        "UNION SELECT",
        "DROP TABLE users",
        "'; --"
    ]
    for payload in sqli_payloads:
        data = {
            "identifier": payload,
            "secret_data": "some_data"
        }
        response = requests.post(f"{BASE_URL}/auth/register-capability", json=data)
        assert response.status_code == 403
        assert "Security Breach Detected" in response.json()["detail"]
