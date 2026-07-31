from datetime import datetime, timedelta
from flask import Blueprint, jsonify, request
from firebase_admin import firestore
from utils.db import get_firestore_client

challenges = Blueprint("challenges", __name__)
db = get_firestore_client()


def _recent_steps(uid, days=7):
    since = (datetime.utcnow().date() - timedelta(days=days - 1)).isoformat()
    docs = (
        db.collection("users")
        .document(uid)
        .collection("activities")
        .where("date", ">=", since)
        .stream()
    )
    return sum(doc.to_dict().get("steps", 0) for doc in docs)


@challenges.route("/challenges/<uid>/generate", methods=["POST"])
def generate_challenge(uid):
    """
    Auto-generate a personalized weekly micro-challenge.
    """
    try:
        payload = request.json or {}
        challenge_type = payload.get("challenge_type", "steps")

        baseline_steps = _recent_steps(uid, days=7)
        if challenge_type == "steps":
            target = max(25000, int(baseline_steps * 1.1))
            unit = "steps"
            title = "Weekly Step Surge"
            description = "Beat last week's total steps by 10%."
        elif challenge_type == "calories":
            target = int(payload.get("target_value", 1800))
            unit = "kcal"
            title = "Weekly Burn Builder"
            description = "Accumulate your weekly calorie burn target."
        else:
            return jsonify({"error": "Unsupported challenge_type"}), 400

        challenge_data = {
            "title": title,
            "description": description,
            "challenge_type": challenge_type,
            "target_value": target,
            "current_value": 0,
            "unit": unit,
            "status": "active",
            "start_date": datetime.utcnow().date().isoformat(),
            "end_date": (datetime.utcnow().date() + timedelta(days=6)).isoformat(),
            "created_at": firestore.SERVER_TIMESTAMP,
            "updated_at": firestore.SERVER_TIMESTAMP,
        }

        ref = (
            db.collection("users")
            .document(uid)
            .collection("challenges")
            .add(challenge_data)
        )

        return jsonify(
            {
                "success": True,
                "message": "Challenge generated successfully",
                "challenge_id": ref[1].id,
                "challenge": challenge_data,
            }
        ), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@challenges.route("/challenges/<uid>", methods=["GET"])
def get_challenges(uid):
    try:
        docs = (
            db.collection("users")
            .document(uid)
            .collection("challenges")
            .stream()
        )
        items = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            target = data.get("target_value", 0)
            current = data.get("current_value", 0)
            data["progress_percent"] = round((current / target) * 100, 1) if target else 0
            items.append(data)

        return jsonify({"success": True, "challenges": items}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@challenges.route("/challenges/<uid>/<challenge_id>/checkin", methods=["POST"])
def checkin_challenge(uid, challenge_id):
    """
    Increment challenge progress with today's contribution.
    """
    try:
        payload = request.json or {}
        increment = int(payload.get("increment", 0))
        if increment <= 0:
            return jsonify({"error": "increment must be a positive integer"}), 400

        doc_ref = (
            db.collection("users")
            .document(uid)
            .collection("challenges")
            .document(challenge_id)
        )
        snap = doc_ref.get()
        if not snap.exists:
            return jsonify({"error": "Challenge not found"}), 404

        challenge = snap.to_dict()
        new_value = challenge.get("current_value", 0) + increment
        target = challenge.get("target_value", 0)
        status = "completed" if target and new_value >= target else "active"

        doc_ref.update(
            {
                "current_value": new_value,
                "status": status,
                "updated_at": firestore.SERVER_TIMESTAMP,
            }
        )

        return jsonify(
            {
                "success": True,
                "message": "Challenge updated",
                "current_value": new_value,
                "target_value": target,
                "status": status,
            }
        ), 200
    except ValueError:
        return jsonify({"error": "increment must be an integer"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400
