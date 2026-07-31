from datetime import datetime, timedelta
from flask import Blueprint, jsonify, request
from utils.db import get_firestore_client

coach = Blueprint("coach", __name__)
db = get_firestore_client()


def _fetch_recent_activities(uid, days=7):
    """Fetch user activities for the last `days` days."""
    since = (datetime.utcnow().date() - timedelta(days=days - 1)).isoformat()
    docs = (
        db.collection("users")
        .document(uid)
        .collection("activities")
        .where("date", ">=", since)
        .stream()
    )
    return [doc.to_dict() for doc in docs]


def _summarize_activities(activities):
    total_duration = sum(a.get("duration_minutes", 0) for a in activities)
    total_steps = sum(a.get("steps", 0) for a in activities)
    total_calories = sum(a.get("calories_burned", 0) for a in activities)
    active_days = len({a.get("date") for a in activities if a.get("date")})

    return {
        "total_duration": total_duration,
        "total_steps": total_steps,
        "total_calories": total_calories,
        "active_days": active_days,
        "avg_duration_per_active_day": round(total_duration / active_days, 1) if active_days else 0,
        "avg_steps_per_active_day": round(total_steps / active_days) if active_days else 0,
    }


def _readiness_score(summary):
    """
    Recovery-aware readiness score (0-100).
    Higher score means the user can handle an intense day.
    """
    active_days = summary["active_days"]
    avg_duration = summary["avg_duration_per_active_day"]

    score = 60

    if active_days >= 5:
        score += 10
    elif active_days <= 2:
        score -= 10

    if avg_duration > 55:
        score -= 12
    elif avg_duration > 35:
        score -= 5
    elif avg_duration >= 20:
        score += 7
    else:
        score -= 8

    return max(0, min(100, int(score)))


def _intensity_bucket(readiness):
    if readiness >= 75:
        return "high"
    if readiness >= 50:
        return "medium"
    return "low"


def _generate_plan(intensity, available_minutes, focus):
    if intensity == "high":
        return [
            {"segment": "warmup", "minutes": 8, "details": "Dynamic mobility + easy cardio"},
            {"segment": "main", "minutes": min(available_minutes - 15, 35), "details": f"{focus} intervals or compound sets"},
            {"segment": "cooldown", "minutes": 7, "details": "Breathing + stretching"},
        ]
    if intensity == "medium":
        return [
            {"segment": "warmup", "minutes": 6, "details": "Mobility + activation"},
            {"segment": "main", "minutes": min(available_minutes - 12, 28), "details": f"Steady {focus} training"},
            {"segment": "cooldown", "minutes": 6, "details": "Walk + light stretching"},
        ]
    return [
        {"segment": "warmup", "minutes": 5, "details": "Gentle walk and mobility"},
        {"segment": "main", "minutes": min(available_minutes - 10, 20), "details": f"Low-impact {focus} session"},
        {"segment": "cooldown", "minutes": 5, "details": "Recovery stretch + hydration"},
    ]


@coach.route("/coach/<uid>/daily-plan", methods=["GET"])
def get_daily_plan(uid):
    """
    Novelty feature:
    Adaptive daily plan based on user's recent workload and recovery readiness.
    """
    try:
        focus = request.args.get("focus", "endurance")
        available_minutes = max(20, min(int(request.args.get("minutes", 40)), 90))

        recent_activities = _fetch_recent_activities(uid, days=7)
        summary = _summarize_activities(recent_activities)
        readiness = _readiness_score(summary)
        intensity = _intensity_bucket(readiness)
        plan = _generate_plan(intensity, available_minutes, focus)

        recovery_tip = (
            "Great day for challenging sets."
            if intensity == "high"
            else "Balanced effort today; keep form sharp."
            if intensity == "medium"
            else "Prioritize light movement and sleep quality."
        )

        return jsonify(
            {
                "success": True,
                "novelty": "adaptive-recovery-coach",
                "recommendation": {
                    "focus": focus,
                    "available_minutes": available_minutes,
                    "readiness_score": readiness,
                    "suggested_intensity": intensity,
                    "recovery_tip": recovery_tip,
                    "hydration_target_ml": 2200 if intensity == "high" else 2000 if intensity == "medium" else 1800,
                    "plan_blocks": plan,
                },
                "data_window_days": 7,
                "summary": summary,
            }
        ), 200
    except ValueError:
        return jsonify({"error": "Invalid minutes value. Use an integer."}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400
