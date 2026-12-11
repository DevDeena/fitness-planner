# FitTracker – Fitness Tracking Application

A full-stack fitness tracking application built with **Flask, Firebase, and Vanilla JavaScript**. FitTracker helps users manage their fitness profiles, set goals, log activities, and monitor their progress through an interactive dashboard.

## Features

- **User Authentication** – Account registration and login using Firebase Authentication.
- **Profile Management** – Manage personal information and fitness-related metrics.
- **Goal Tracking** – Create fitness goals and monitor progress.
- **Activity Logging** – Record workouts and track activity history.
- **Progress Analytics** – Visualize fitness progress through interactive charts.
- **Achievement System** – Track achievements and milestones.
- **Adaptive Coaching** – Personalized daily training suggestions through the coaching module.
- **Challenge Engine** – Weekly personalized fitness challenges.
- **Responsive Interface** – Designed for desktop, tablet, and mobile devices.
- **Firestore Integration** – Store and retrieve application data using Cloud Firestore.

## Technology Stack

| Component | Technologies |
|---|---|
| Backend | Python, Flask |
| Database | Google Cloud Firestore |
| Authentication | Firebase Authentication |
| Frontend | HTML5, CSS3, JavaScript |
| Data Visualization | Chart.js |
| Firebase Integration | Firebase Admin SDK |

## Project Structure

```text
fitness_planner/
│
├── app.py
├── requirements.txt
├── SETUP.md
├── .env.example
├── .gitignore
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── modules/
│   ├── auth.py
│   ├── profile.py
│   ├── activity.py
│   ├── goals.py
│   ├── coach.py
│   ├── challenges.py
│   ├── insights.py
│   └── engagement.py
│
└── utils/
    └── db.py
```

## Getting Started

### Prerequisites

- Python 3.x
- pip
- A Firebase project
- Firebase Authentication enabled
- Cloud Firestore configured

### 1. Clone the Repository

```bash
git clone https://github.com/DevDeena/fitness-planner.git
cd fitness-planner
```

### 2. Create a Virtual Environment

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Firebase

Follow the instructions in [SETUP.md](SETUP.md) to:

- Create and configure a Firebase project.
- Enable Firebase Authentication.
- Set up Cloud Firestore.
- Configure the Firebase credentials.
- Configure the frontend Firebase settings.

### 5. Configure Environment Variables

Copy the example environment file:

```powershell
Copy-Item .env.example .env
```

Update `.env` with the required configuration values according to `SETUP.md`.

**Important:** Never commit `.env` files, Firebase service account credentials, or other private configuration files to GitHub.

### 6. Run the Application

Start the Flask backend:

```bash
python app.py
```

Open the frontend using the local serving instructions provided in `SETUP.md`.

## Application Modules

| Module | Responsibility |
|---|---|
| `auth.py` | Authentication and user identity |
| `profile.py` | User profiles and health metrics |
| `activity.py` | Workout and activity logging |
| `goals.py` | Fitness goal management |
| `coach.py` | Adaptive daily training planner |
| `challenges.py` | Weekly fitness challenges |
| `insights.py` | Progress analytics and insights |
| `engagement.py` | Nutrition, notifications, community feed, and system statistics |
| `db.py` | Firestore database utilities |

## Security

The application includes the following security-related components:

- Firebase Authentication for user authentication.
- Firestore Security Rules for database access control.
- Environment-based configuration for sensitive settings.
- `.gitignore` rules to prevent sensitive files from being committed.
- CORS configuration for frontend-backend communication.

Firebase Security Rules should be reviewed and configured according to the application's access requirements.

## Browser Support

- Google Chrome / Chromium
- Mozilla Firefox
- Microsoft Edge
- Safari
- Mobile browsers

## Troubleshooting

**Firebase connection issues**

- Verify the Firebase project configuration.
- Check the frontend Firebase configuration in `frontend/script.js`.
- Verify that the backend credentials and environment variables are configured correctly.
- Check the browser console and Flask terminal for errors.

**Activities not saving**

- Ensure the user is authenticated.
- Verify Firestore Security Rules.
- Check the browser's Network tab for failed requests.
- Check the Flask terminal for backend errors.

**Frontend not loading**

- Verify that the frontend files are present.
- Check the browser console for JavaScript errors.
- Confirm that the backend is running when required.
- Clear the browser cache and reload the application.

## Future Enhancements

- Mobile application using React Native.
- Wearable device integration.
- Social features and leaderboards.
- Advanced meal planning.
- Custom workout templates.
- Push notifications.
- Enhanced analytics and insights.

## Documentation

For detailed installation, Firebase configuration, and deployment instructions, refer to:

- [Setup Guide](SETUP.md)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [Cloud Firestore Documentation](https://firebase.google.com/docs/firestore)

---

**FitTracker – Track your activities. Set your goals. Make progress.**