from flask import Blueprint, request, jsonify
import firebase_admin
from firebase_admin import auth as firebase_auth
from firebase_admin import firestore
from utils.db import get_firestore_client
import json

auth = Blueprint('auth', __name__)
db = get_firestore_client()

@auth.route('/signup', methods=['POST'])
def signup():
    """Create a new user account with Firebase Auth and create user profile"""
    try:
        data = request.json
        email = data.get('email')
        password = data.get('password')
        full_name = data.get('full_name', '')
        
        if not email or not password:
            return jsonify({"error": "Email and password required"}), 400
        
        # Create user in Firebase Auth
        user = firebase_auth.create_user(
            email=email,
            password=password,
            display_name=full_name
        )
        
        # Create user profile in Firestore
        user_data = {
            'uid': user.uid,
            'email': email,
            'full_name': full_name,
            'created_at': firestore.SERVER_TIMESTAMP,
            'updated_at': firestore.SERVER_TIMESTAMP
        }
        
        db.collection('users').document(user.uid).set(user_data)
        
        return jsonify({
            "success": True,
            "message": "User created successfully",
            "uid": user.uid
        }), 201
        
    except firebase_auth.EmailAlreadyExistsError:
        return jsonify({"error": "Email already exists"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@auth.route('/login', methods=['POST'])
def login():
    """Verify user credentials (Note: In production, this should be client-side with Firebase SDK)"""
    try:
        data = request.json
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({"error": "Email and password required"}), 400
        
        # In production, authentication should be done client-side with Firebase SDK
        # This endpoint is mainly for verification purposes
        user = firebase_auth.get_user_by_email(email)
        
        return jsonify({
            "success": True,
            "message": "User verified",
            "uid": user.uid,
            "email": user.email
        }), 200
        
    except firebase_auth.UserNotFoundError:
        return jsonify({"error": "User not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@auth.route('/user/<uid>', methods=['GET'])
def get_user(uid):
    """Get user profile from Firestore"""
    try:
        user_doc = db.collection('users').document(uid).get()
        
        if not user_doc.exists:
            return jsonify({"error": "User not found"}), 404
        
        return jsonify(user_doc.to_dict()), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 400
