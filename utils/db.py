import firebase_admin
from firebase_admin import credentials
from firebase_admin import firestore
import os
from dotenv import load_dotenv

# Load .env file from project root
load_dotenv()

# Initialize Firebase
try:
    firebase_admin.get_app()
except ValueError:
    # App not initialized yet
    credentials_path = os.getenv('FIREBASE_CREDENTIALS', 'firebase-key.json')
    
    # Convert to absolute path if relative
    if not os.path.isabs(credentials_path):
        credentials_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), credentials_path)
    
    if os.path.exists(credentials_path):
        cred = credentials.Certificate(credentials_path)
        firebase_admin.initialize_app(cred)
    else:
        raise FileNotFoundError(f"Firebase credentials file not found at: {credentials_path}")

# Get Firestore client
db = firestore.client()

def get_firestore_client():
    """Returns the Firestore client"""
    return db
