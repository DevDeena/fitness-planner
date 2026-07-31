from flask import Flask
from flask_cors import CORS

from modules.auth import auth
from modules.profile import profile
from modules.activity import activity
from modules.goals import goals
from modules.coach import coach
from modules.challenges import challenges
from modules.insights import insights
from modules.engagement import engagement

app = Flask(__name__)

# Enable CORS for all routes
CORS(app)

# Register all modules
app.register_blueprint(auth)
app.register_blueprint(profile)
app.register_blueprint(activity)
app.register_blueprint(goals)
app.register_blueprint(coach)
app.register_blueprint(challenges)
app.register_blueprint(insights)
app.register_blueprint(engagement)

@app.route('/')
def home():
    return "Fitness Tracker API Running"

if __name__ == '__main__':
    app.run(debug=True)
