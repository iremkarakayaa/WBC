import hashlib
import hmac
import os


def hash_password(plain: str) -> str:
    """PBKDF2-HMAC-SHA256 ile şifre hash'ler. Format: hex_salt$hex_hash"""
    salt = os.urandom(32)
    dk = hashlib.pbkdf2_hmac("sha256", plain.encode(), salt, 260_000)
    return salt.hex() + "$" + dk.hex()


def verify_password(plain: str, stored: str) -> bool:
    try:
        salt_hex, hash_hex = stored.split("$", 1)
        salt = bytes.fromhex(salt_hex)
        stored_hash = bytes.fromhex(hash_hex)
        dk = hashlib.pbkdf2_hmac("sha256", plain.encode(), salt, 260_000)
        return hmac.compare_digest(dk, stored_hash)
    except Exception:
        return False
