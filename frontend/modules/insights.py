from collections import defaultdict
from datetime import datetime, timedelta

from flask import Blueprint, jsonify

from utils.db import get_firestore_client

insights = Blueprint("insights", __name__)
db = get_firestore_client()


def _calculate_streak(activities):
    if not activities:
        return 0

    activity_dates = {item.get("date") for item in activities if item.get("date")}
    streak = 0
    current = datetime.utcnow().date()

    while current.isoformat() in activity_dates:
        streak += 1
        current -= timedelta(days=1)

    return streak


def _achievement_count(activities, goals):
    total_activities = len(activities)
    total_distance = sum(float(a.get("distance_km", 0) or 0) for a in activities)
    completed_goals = sum(
        1
        for goal in goals
        if (goal.get("target_value", 0) or 0) > 0
        and (goal.get("current_value", 0) or 0) >= (goal.get("target_value", 0) or 0)
    )

    unlocked = 0
    if total_activities >= 1:
        unlocked += 1
    if total_activities >= 5:
        unlocked += 1
    if total_distance >= 42:
        unlocked += 1
    if completed_goals >= 1:
        unlocked += 1

    return unlocked


@insights.route("/insights/<uid>/snapshot", methods=["GET"])
def get_snapshot(uid):
    """Unified summary for overview and tracker screens."""
    try:
        user_ref = db.collection("users").document(uid)
        activities = [doc.to_dict() for doc in user_ref.collection("activities").stream()]
        goals = [doc.to_dict() for doc in user_ref.collection("goals").stream()]
        challenges = [doc.to_dict() for doc in user_ref.collection("challenges").stream()]

        total_workouts = len(activities)
        total_calories = sum(a.get("calories_burned", 0) or 0 for a in activities)
        streak = _calculate_streak(activities)

        goal_count = len(goals)
        completed_goals = 0
        progress_sum = 0
        for goal in goals:
            target = goal.get("target_value", 0) or 0
            current = goal.get("current_value", 0) or 0
            pct = ((current / target) * 100) if target > 0 else 0
            progress_sum += pct
            if pct >= 100:
                completed_goals += 1

        avg_goal_progress = round(progress_sum / goal_count) if goal_count else 0
        active_challenges = sum(1 for item in challenges if item.get("status") == "active")

        return jsonify(
            {
                "success": True,
                "overview": {
                    "workouts_completed": total_workouts,
                    "calories_burned": total_calories,
                    "current_streak_days": streak,
                    "achievements_unlocked": _achievement_count(activities, goals),
                },
                "tracker": {
                    "completed_goals": completed_goals,
                    "total_goals": goal_count,
                    "average_goal_progress_percent": avg_goal_progress,
                    "active_goals": goal_count,
                    "day_streak": streak,
                },
                "planner": {
                    "active_challenges": active_challenges,
                    "next_focus_hint": "Generate a daily plan to balance intensity and recovery.",
                },
            }
        ), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@insights.route("/insights/<uid>/weekly", methods=["GET"])
def get_weekly(uid):
    """7-day rollup for charting."""
    try:
        user_ref = db.collection("users").document(uid)
        activities = [doc.to_dict() for doc in user_ref.collection("activities").stream()]
        daily_data = defaultdict(lambda: {"steps": 0, "calories": 0})

        today = datetime.utcnow().date()
        for i in range(6, -1, -1):
            date_key = (today - timedelta(days=i)).isoformat()
            daily_data[date_key] = {"steps": 0, "calories": 0}

        for activity in activities:
            date_key = activity.get("date")
            if date_key in daily_data:
                daily_data[date_key]["steps"] += activity.get("steps", 0) or 0
                daily_data[date_key]["calories"] += activity.get("calories_burned", 0) or 0

        return jsonify({"success": True, "weekly_data": dict(daily_data)}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
