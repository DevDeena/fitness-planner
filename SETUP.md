# FitTracker - Firebase Fitness Tracking Application

A modern, full-featured fitness tracking application built with Flask, Firebase, and a professional React-like frontend.

## Features

✅ **Authentication**
- Email/password registration and login via Firebase Auth
- Secure session management
- Persistent user sessions

✅ **User Profiles**
- Complete personal information management
- Physical metrics (height, weight, BMI calculation)
- Fitness goals tracking

✅ **fitness Goals**
- Create and manage multiple fitness goals
- Track progress towards goals
- Support for various goal types (steps, calories, water, etc.)

✅ **Activity Logging**
- Log workouts and activities
- Track steps, duration, calories burned, distance
- Add notes and details to activities

✅ **Progress Tracking**
- Visual progress charts and statistics
- Weekly progress overview
- Goal-based analytics

✅ **Professional UI**
- Modern, responsive design
- Beautiful gradient styling
- Mobile-friendly interface
- Smooth animations and transitions

## Setup Instructions

### Prerequisites

- Python 3.7+
- Node.js (optional, for frontend development)
- Firebase project account
- Modern web browser

### 1. Firebase Setup

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Create project"
   - Follow the setup wizard

2. **Enable Firestore Database**
   - In the Firebase Console, go to "Firestore Database"
   - Click "Create Database"
   - Choose "Start in production mode"
   - Select your preferred region

3. **Enable Authentication**
   - Go to "Authentication"
   - Click "Get started"
   - Enable "Email/Password" sign-in method

4. **Get Your Firebase Config**
   - Go to "Project settings" (gear icon)
   - Under "Your apps", find your web app
   - Copy the firebase config object

5. **Generate Service Account Key**
   - Go to "Project settings" > "Service accounts"
   - Click "Generate new private key"
   - Save the JSON file as `firebase-key.json` in your project root

### 2. Frontend Setup

1. **Update Firebase Config**
   
   Open `frontend/script.js` and replace the Firebase configuration:

   ```javascript
   const firebaseConfig = {
       apiKey: "YOUR_API_KEY",
       authDomain: "your-project.firebaseapp.com",
       projectId: "your-project-id",
       storageBucket: "your-project.appspot.com",
       messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
       appId: "YOUR_APP_ID"
   };
   ```

   Replace the values with your Firebase project credentials.

### 3. Backend Setup

1. **Create Python Virtual Environment**

   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install Dependencies**

   ```bash
   pip install -r requirements.txt
   ```

3. **Set Environment Variables**

   Create a `.env` file in the project root:

   ```env
   FIREBASE_CREDENTIALS=firebase-key.json
   FLASK_ENV=development
   FLASK_DEBUG=True
   ```

4. **Run the Backend Server**

   ```bash
   python app.py
   ```

   The server will start at `http://localhost:5000`

### 4. Frontend Setup

Simply open `frontend/index.html` in a web browser, or serve it with a local server:

```bash
# Using Python 3
python -m http.server 8000 --directory frontend

# Or using Node.js
npx http-server frontend
```

Access the application at `http://localhost:8000`

## Firestore Database Structure

```
users/
├── {uid}
│   ├── email: string
│   ├── full_name: string
│   ├── date_of_birth: string
│   ├── gender: string
│   ├── height: number (cm)
│   ├── weight: number (kg)
│   ├── bmi: number
│   ├── primary_fitness_goal: string
│   ├── secondary_fitness_goal: string
│   ├── created_at: timestamp
│   ├── updated_at: timestamp
│   │
│   ├── goals/
│   │   └── {goalId}
│   │       ├── goal_type: string
│   │       ├── target_value: number
│   │       ├── current_value: number
│   │       ├── unit: string
│   │       ├── frequency: string
│   │       ├── created_at: timestamp
│   │       └── updated_at: timestamp
│   │
│   ├── activities/
│   │   └── {activityId}
│   │       ├── activity_type: string
│   │       ├── steps: number
│   │       ├── duration_minutes: number
│   │       ├── calories_burned: number
│   │       ├── distance_km: number
│   │       ├── notes: string
│   │       ├── date: string
│   │       └── created_at: timestamp
│   │
│   ├── diet_entries/
│   │   └── {entryId}
│   │       ├── food_item: string
│   │       ├── calories: number
│   │       ├── protein: number
│   │       ├── carbs: number
│   │       ├── fats: number
│   │       ├── meal_type: string
│   │       ├── date: string
│   │       └── created_at: timestamp
│   │
│   └── notifications/
│       └── {notificationId}
│           ├── title: string
│           ├── message: string
│           ├── type: string
│           ├── read: boolean
│           └── created_at: timestamp
```

## API Endpoints

### Authentication
- `POST /signup` - Register new user
- `POST /login` - Login user

### Profile
- `GET /profile/<uid>` - Get user profile
- `POST /profile/<uid>` - Update user profile
- `POST /profile/<uid>/picture` - Update profile picture

### Goals
- `GET /goals/<uid>` - Get all goals
- `POST /goals/<uid>` - Create new goal
- `GET /goals/<uid>/<goal_id>` - Get specific goal
- `PUT /goals/<uid>/<goal_id>` - Update goal
- `DELETE /goals/<uid>/<goal_id>` - Delete goal

### Activities
- `GET /activity/<uid>` - Get all activities
- `POST /activity/<uid>` - Add new activity
- `DELETE /activity/<uid>/<activity_id>` - Delete activity

### Progress
- `GET /progress/<uid>` - Get overall progress
- `GET /progress/<uid>/weekly` - Get weekly progress
- `GET /progress/<uid>/goals` - Get goal progress

### Diet
- `GET /diet/<uid>` - Get diet entries
- `POST /diet/<uid>` - Add diet entry

### Analytics
- `GET /analytics/<uid>` - Get user analytics

## Project Structure

```
fitness_planner/
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
├── firebase-key.json      # Firebase service account (create this)
├── .env                   # Environment variables
│
├── frontend/
│   ├── index.html        # Main HTML file
│   ├── style.css         # Styling
│   └── script.js         # JavaScript with Firebase integration
│
├── modules/
│   ├── auth.py           # Authentication module
│   ├── profile.py        # User profile module
│   ├── activity.py       # Activity tracking module
│   ├── goals.py          # Goals management module
│   ├── progress.py       # Progress tracking module
│   ├── diet.py           # Diet tracking module
│   ├── analytics.py      # Analytics module
│   ├── notifications.py  # Notifications module
│   ├── social.py         # Social features module
│   └── admin.py          # Admin functions
│
└── utils/
    └── db.py             # Firestore database utilities
```

## Usage

1. **Register**: Create a new account with email and password
2. **Set Profile**: Complete your profile with personal information and fitness goals
3. **Log Activities**: Record your workouts and activities
4. **Track Goals**: Set fitness goals and monitor progress
5. **View Progress**: Check weekly progress charts and statistics

## Security Notes

⚠️ **Important Security Considerations**:

1. Never commit `firebase-key.json` to version control
2. Add `firebase-key.json` to `.gitignore`
3. Use environment variables for sensitive data
4. Implement proper Firebase security rules in Firestore
5. Validate and sanitize all user inputs on the backend

### Firebase Security Rules Example

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own documents
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
      
      // Subcollections
      match /{document=**} {
        allow read, write: if request.auth.uid == userId;
      }
    }
  }
}
```

## Troubleshooting

### Firebase Connection Issues
- Verify `firebase-key.json` is in the correct location
- Check that the service account has proper permissions
- Ensure GOOGLE_APPLICATION_CREDENTIALS environment variable is set if needed

### Frontend Not Loading
- Check browser console for errors (F12)
- Verify Firebase config is correct in `script.js`
- Check that CORS is enabled on backend

### Activities Not Saving
- Verify user is logged in
- Check Firestore database permissions
- Check browser console for errors

## Future Enhancements

- [ ] Social sharing of achievements
- [ ] Workout templates and plans
- [ ] Nutrition database integration
- [ ] Wearable device integration
- [ ] Push notifications
- [ ] Mobile app (React Native)
- [ ] Advanced analytics and insights
- [ ] Leaderboards and challenges

## License

MIT License - feel free to use this project for personal or commercial use.

## Support

For issues or questions, please refer to:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)

---

**Happy tracking! Start your fitness journey today! 🏋️**
