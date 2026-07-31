# FitTracker - Complete Fitness Tracking Application

A modern, professional fitness tracking application with Firebase backend and a beautiful, responsive frontend.

## ✨ What's New

This project has been completely redesigned with:

### Backend Improvements
- **Firebase Firestore Integration** - Replaced SQLite with Cloud Firestore for scalable, real-time database
- **Firebase Authentication** - Secure user authentication with email/password
- **Modern REST API** - Updated all endpoints to work with Firestore
- **CORS Support** - Enabled Cross-Origin Resource Sharing for frontend-backend communication
- **Consolidated Modules**:
  - `auth.py` - Authentication and identity bootstrapping
  - `profile.py` - Account profile and health metrics
  - `activity.py` - Workout/activity logging
  - `goals.py` - Goal lifecycle and progress values
  - `coach.py` - Adaptive daily training planner
  - `challenges.py` - Weekly micro-challenge engine
  - `insights.py` - Unified overview/tracker analytics snapshots
  - `engagement.py` - Nutrition, notifications, community feed, system stats

### Frontend Transformation
- **Professional UI Design** - Beautiful, modern interface matching professional mockups
- **Responsive Layout** - Works perfectly on desktop, tablet, and mobile
- **Multiple Pages**:
  - Login page with email/password authentication
  - Signup page with comprehensive profile setup
  - Dashboard with user stats and profile information
  - Goals page with progress tracking and activity logging
  - Profile management with health metrics
  
- **Key Features**:
  - User authentication with Firebase
  - Real-time data updates from Firestore
  - Activity history and filtering
  - Progress charts using Chart.js
  - Goal progress visualization
  - Achievement tracking
  - Smooth animations and transitions
  - Mobile-responsive design

### Complete Setup Guide
- **SETUP.md** - Comprehensive setup instructions for Firebase and deployment
- **.env.example** - Environment variables template
- **.gitignore** - Prevents sensitive files from being committed

## Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Set Up Firebase
Follow the detailed instructions in [SETUP.md](SETUP.md)

### 3. Configure Environment
Copy `.env.example` to `.env` and update with your Firebase credentials

### 4. Run the Backend
```bash
python app.py
```

### 5. Open Frontend
Open `frontend/index.html` in your browser or serve it locally

## Project Structure

```
fitness_planner/
├── SETUP.md                 # Complete setup guide
├── app.py                   # Flask application
├── requirements.txt         # Python dependencies
├── .env.example             # Example environment variables
├── .gitignore               # Git ignore rules
│
├── frontend/
│   ├── index.html          # Professional UI
│   ├── style.css           # Beautiful styling
│   └── script.js           # Firebase integration & logic
│
├── modules/
│   ├── auth.py             # Firebase Auth
│   ├── profile.py          # Profile Management
│   ├── activity.py         # Activity Tracking
│   ├── goals.py            # Goal Management
│   ├── coach.py            # Adaptive daily planner
│   ├── challenges.py       # Personalized challenges
│   ├── insights.py         # Consolidated insights/analytics
│   └── engagement.py       # Nutrition + notifications + social + stats
│
└── utils/
    └── db.py               # Firestore utilities
```

## Key Features

✅ User Authentication
✅ Profile Management
✅ Goal Setting & Tracking
✅ Activity Logging
✅ Progress Analytics
✅ Week Progress Charts
✅ Achievement System
✅ Responsive Design
✅ Real-time Updates
✅ Data Security
✅ Adaptive AI-style Coaching (novelty)
✅ Personalized Challenge Engine (novelty)

## Next Steps

1. **Configure Firebase**
   - Create a Firebase project
   - Get your credentials
   - Update `frontend/script.js` with your config

2. **Set Environment Variables**
   - Copy `.env.example` to `.env`
   - Add your Firebase credentials

3. **Run the Application**
   - Start the backend: `python app.py`
   - Open the frontend in your browser

4. **Start Using**
   - Create an account
   - Set your profile and goals
   - Start logging activities
   - Track your progress!

## Technology Stack

- **Backend**: Python, Flask, Firebase Admin SDK
- **Database**: Google Cloud Firestore
- **Auth**: Firebase Authentication
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Charts**: Chart.js
- **Styling**: Custom CSS with modern design patterns

## Security

- ✅ Firebase Authentication
- ✅ Firestore Security Rules
- ✅ Environment-based configuration
- ✅ Sensitive data protection
- ✅ CORS enabled for secure requests

## Browser Support

- Chrome/Chromium (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## Troubleshooting

**Issue**: Firebase not connected?
- Verify `firebase-key.json` exists
- Check Firebase config in `script.js`
- Check browser console (F12) for errors

**Issue**: Activities not saving?
- Check user is logged in
- Verify Firestore permissions
- Check network tab in developer tools

**Issue**: UI not loading?
- Clear browser cache
- Check console for JavaScript errors
- Verify Firebase config is correct

## Getting Help

Refer to [SETUP.md](SETUP.md) for detailed setup instructions and troubleshooting.

### Useful Resources
- [Firebase Documentation](https://firebase.google.com/docs)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [Firestore Guide](https://firebase.google.com/docs/firestore)

## Future Enhancements

- Mobile app (React Native)
- Wearable device integration
- Social features & leaderboards
- Advanced meal planning
- Workout templates
- Push notifications
- Advanced analytics & insights

---

**Ready to start? Follow the instructions in [SETUP.md](SETUP.md)**

🏋️ Get fit with FitTracker!
