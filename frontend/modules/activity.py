from flask import Blueprint, request, jsonify
from firebase_admin import firestore
from utils.db import get_firestore_client
from datetime import datetime

activity = Blueprint('activity', __name__)
db = get_firestore_client()

@activity.route('/activity/<uid>', methods=['POST'])
def add_activity(uid):
    """Add a new activity/workout for a user"""
    try:
        data = request.json
        
        activity_data = {
            'activity_type': data.get('activity_type'),  # e.g., "walking", "running", "gym"
            'steps': data.get('steps', 0),
            'duration_minutes': data.get('duration_minutes', 0),
            'calories_burned': data.get('calories_burned', 0),
            'distance_km': data.get('distance_km', 0),
            'notes': data.get('notes', ''),
            'date': data.get('date', datetime.now().date().isoformat()),
            'created_at': firestore.SERVER_TIMESTAMP
        }
        
        doc_ref = db.collection('users').document(uid).collection('activities').add(activity_data)
        
        return jsonify({
            "success": True,
            "message": "Activity added successfully",
            "activity_id": doc_ref[1].id
        }), 201
        
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@activity.route('/activity/<uid>', methods=['GET'])
def get_activities(uid):
    """Get all activities for a user"""
    try:
        activities_docs = db.collection('users').document(uid).collection('activities').stream()
        activities_list = [doc.to_dict() for doc in activities_docs]
        return jsonify({"activities": activities_list}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@activity.route('/activity/<uid>/<activity_id>', methods=['DELETE'])
def delete_activity(uid, activity_id):
    """Delete an activity"""
    try:
        db.collection('users').document(uid).collection('activities').document(activity_id).delete()
        return jsonify({"success": True, "message": "Activity deleted"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
