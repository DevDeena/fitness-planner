from flask import Blueprint, jsonify, request
from firebase_admin import firestore

from utils.db import get_firestore_client

engagement = Blueprint("engagement", __name__)
db = get_firestore_client()


@engagement.route("/engagement/<uid>/nutrition", methods=["GET", "POST"])
def nutrition(uid):
    """
    Nutrition logging module:
    - POST adds a nutrition entry
    - GET lists nutrition entries
    """
    try:
        user_ref = db.collection("users").document(uid)
        if request.method == "POST":
            data = request.json or {}
            entry = {
                "food_item": data.get("food_item"),
                "calories": data.get("calories", 0),
                "protein": data.get("protein", 0),
                "carbs": data.get("carbs", 0),
                "fats": data.get("fats", 0),
                "meal_type": data.get("meal_type", "snack"),
                "date": data.get("date"),
                "created_at": firestore.SERVER_TIMESTAMP,
            }
            ref = user_ref.collection("nutrition_entries").add(entry)
            return jsonify({"success": True, "entry_id": ref[1].id}), 201

        docs = user_ref.collection("nutrition_entries").stream()
        return jsonify({"success": True, "entries": [d.to_dict() for d in docs]}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@engagement.route("/engagement/<uid>/notifications", methods=["GET", "POST"])
def notifications(uid):
    """
    Notification center module:
    - POST creates a notification
    - GET fetches notifications
    """
    try:
        user_ref = db.collection("users").document(uid)
        if request.method == "POST":
            data = request.json or {}
            payload = {
                "title": data.get("title"),
                "message": data.get("message"),
                "type": data.get("type", "info"),
                "read": False,
                "created_at": firestore.SERVER_TIMESTAMP,
            }
            user_ref.collection("notifications").add(payload)
            return jsonify({"success": True, "message": "Notification created"}), 201

        docs = user_ref.collection("notifications").stream()
        items = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            items.append(data)
        return jsonify({"success": True, "notifications": items}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@engagement.route("/engagement/<uid>/notifications/<notification_id>/read", methods=["POST"])
def mark_notification_read(uid, notification_id):
    """Mark a single notification as read."""
    try:
        doc_ref = (
            db.collection("users")
            .document(uid)
            .collection("notifications")
            .document(notification_id)
        )
        snapshot = doc_ref.get()
        if not snapshot.exists:
            return jsonify({"error": "Notification not found"}), 404

        doc_ref.update({"read": True, "read_at": firestore.SERVER_TIMESTAMP})
        return jsonify({"success": True, "message": "Notification marked as read"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@engagement.route("/engagement/<uid>/updates", methods=["POST"])
def post_update(uid):
    """Community updates module (social status posts)."""
    try:
        data = request.json or {}
        update = {
            "content": data.get("content"),
            "activity_type": data.get("activity_type"),
            "likes": 0,
            "created_at": firestore.SERVER_TIMESTAMP,
            "uid": uid,
        }
        db.collection("community_updates").add(update)
        return jsonify({"success": True, "message": "Update posted"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@engagement.route("/engagement/feed", methods=["GET"])
def feed():
    """Global community feed."""
    try:
        docs = db.collection("community_updates").stream()
        items = [d.to_dict() for d in docs]
        items.sort(key=lambda x: str(x.get("created_at", "")), reverse=True)
        return jsonify({"success": True, "feed": items}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@engagement.route("/engagement/system/stats", methods=["GET"])
def system_stats():
    """Admin-style high-level stats for dashboarding."""
    try:
        users = list(db.collection("users").stream())
        total_users = len(users)
        total_activities = 0
        total_goals = 0
        for user in users:
            total_activities += len(list(user.reference.collection("activities").stream()))
            total_goals += len(list(user.reference.collection("goals").stream()))

        return jsonify(
            {
                "success": True,
                "total_users": total_users,
                "total_activities": total_activities,
                "total_goals": total_goals,
            }
        ), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
