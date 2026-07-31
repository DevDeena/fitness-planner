from flask import Blueprint, request, jsonify
from firebase_admin import firestore
from utils.db import get_firestore_client
from datetime import datetime

goals = Blueprint('goals', __name__)
db = get_firestore_client()

@goals.route('/goals/<uid>', methods=['GET'])
def get_goals(uid):
    """Get all goals for a user"""
    try:
        goals_docs = db.collection('users').document(uid).collection('goals').stream()
        goals_list = [doc.to_dict() for doc in goals_docs]
        return jsonify({"goals": goals_list}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@goals.route('/goals/<uid>', methods=['POST'])
def create_goal(uid):
    """Create a new fitness goal"""
    try:
        data = request.json
        
        goal_data = {
            'goal_type': data.get('goal_type'),  # e.g., "steps", "calories", "water"
            'target_value': data.get('target_value'),
            'current_value': data.get('current_value', 0),
            'unit': data.get('unit'),  # e.g., "steps", "kcal", "glasses"
            'frequency': data.get('frequency', 'daily'),  # daily, weekly, monthly
            'created_at': firestore.SERVER_TIMESTAMP,
            'updated_at': firestore.SERVER_TIMESTAMP
        }
        
        doc_ref = db.collection('users').document(uid).collection('goals').add(goal_data)
        
        return jsonify({
            "success": True,
            "message": "Goal created successfully",
            "goal_id": doc_ref[1].id
        }), 201
        
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@goals.route('/goals/<uid>/<goal_id>', methods=['GET'])
def get_goal(uid, goal_id):
    """Get a specific goal"""
    try:
        doc = db.collection('users').document(uid).collection('goals').document(goal_id).get()
        if not doc.exists:
            return jsonify({"error": "Goal not found"}), 404
        return jsonify(doc.to_dict()), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@goals.route('/goals/<uid>/<goal_id>', methods=['PUT'])
def update_goal(uid, goal_id):
    """Update a goal"""
    try:
        data = request.json
        
        goal_data = {
            'target_value': data.get('target_value'),
            'current_value': data.get('current_value'),
            'frequency': data.get('frequency'),
            'updated_at': firestore.SERVER_TIMESTAMP
        }
        
        # Remove None values
        goal_data = {k: v for k, v in goal_data.items() if v is not None}
        
        db.collection('users').document(uid).collection('goals').document(goal_id).update(goal_data)
        
        return jsonify({
            "success": True,
            "message": "Goal updated successfully"
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@goals.route('/goals/<uid>/<goal_id>', methods=['DELETE'])
def delete_goal(uid, goal_id):
    """Delete a goal"""
    try:
        db.collection('users').document(uid).collection('goals').document(goal_id).delete()
        return jsonify({"success": True, "message": "Goal deleted"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
