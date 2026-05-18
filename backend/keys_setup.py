import os
from pathlib import Path
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives import serialization

BASE_DIR = Path(__file__).resolve().parent.parent
KEYS_DIR = BASE_DIR / "keys"

def generate_key_pair(name):
    # Generate RSA private key
    private_key = rsa.generate_private_key(
        public_exponent=65537,
        key_size=2048,
    )
    
    # Generate RSA public key
    public_key = private_key.public_key()
    
    # Serialize private key to PEM
    pem_private = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.TraditionalOpenSSL,
        encryption_algorithm=serialization.NoEncryption()
    )
    
    # Serialize public key to PEM
    pem_public = public_key.public_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PublicFormat.SubjectPublicKeyInfo
    )
    
    # Save to files
    KEYS_DIR.mkdir(exist_ok=True)

    with open(KEYS_DIR / f'{name}_private.pem', 'wb') as f:
        f.write(pem_private)
        
    with open(KEYS_DIR / f'{name}_public.pem', 'wb') as f:
        f.write(pem_public)
        
    print(f"Generated {name} key pair.")

if __name__ == "__main__":
    print("Generating RSA key pairs for Vehicle and Edge Server...")
    generate_key_pair('vehicle')
    generate_key_pair('edge_server')
    print("Setup complete. Keys are ready to be used.")
