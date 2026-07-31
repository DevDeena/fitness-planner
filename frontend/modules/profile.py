from flask import Blueprint, request, jsonify
from firebase_admin import firestore
from utils.db import get_firestore_client

profile = Blueprint('profile', __name__)
db = get_firestore_client()

@profile.route('/profile/<uid>', methods=['GET'])
def get_profile(uid):
    """Get user profile"""
    try:
        doc = db.collection('users').document(uid).get()
        if not doc.exists:
            return jsonify({"error": "User not found"}), 404
        return jsonify(doc.to_dict()), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@profile.route('/profile/<uid>', methods=['POST'])
def update_profile(uid):
    """Update user profile with personal information and physical metrics"""
    try:
        data = request.json
        
        # Calculate BMI if height and weight are provided, otherwise accept explicit bmi
        bmi = data.get('bmi')
        if 'height' in data and 'weight' in data and data.get('height') and data.get('weight'):
            height_m = data['height'] / 100
            bmi = round(data['weight'] / (height_m ** 2), 2)
        
        # Prepare profile data
        profile_data = {
            'full_name': data.get('full_name'),
            'date_of_birth': data.get('date_of_birth'),
            'gender': data.get('gender'),
            'height': data.get('height'),  # in cm
            'weight': data.get('weight'),  # in kg
            'bmi': bmi,
            'primary_fitness_goal': data.get('primary_fitness_goal'),
            'secondary_fitness_goal': data.get('secondary_fitness_goal'),
            'updated_at': firestore.SERVER_TIMESTAMP
        }
        
        # Remove None values
        profile_data = {k: v for k, v in profile_data.items() if v is not None}
        
        # Upsert user document to avoid failing when profile doc doesn't exist yet
        db.collection('users').document(uid).set(profile_data, merge=True)
        
        return jsonify({
            "success": True,
            "message": "Profile updated successfully",
            "bmi": bmi
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@profile.route('/profile/<uid>/picture', methods=['POST'])
def update_profile_picture(uid):
    """Update user profile picture (stores URL)"""
    try:
        data = request.json
        picture_url = data.get('picture_url')
        
        if not picture_url:
            return jsonify({"error": "Picture URL required"}), 400
        
        db.collection('users').document(uid).update({
            'profile_picture_url': picture_url,
            'updated_at': firestore.SERVER_TIMESTAMP
        })
        
        return jsonify({
            "success": True,
            "message": "Profile picture updated"
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 400
