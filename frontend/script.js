// =====================================================
// FIREBASE CONFIGURATION
// ===================================================== 

const firebaseConfig = {
    apiKey: "AIzaSyBWsjoyv4iE3F3ltE5hONrAeB9y7pR9o90",
    authDomain: "fitness-planner-d1bd7.firebaseapp.com",
    projectId: "fitness-planner-d1bd7",
    storageBucket: "fitness-planner-d1bd7.firebasestorage.app",
    messagingSenderId: "901401774965",
    appId: "1:901401774965:web:25cea2d65966d907f0613c"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

console.log('Firebase initialized successfully');

// =====================================================
// GLOBAL VARIABLES
// ===================================================== 

let currentUser = null;
let currentPage = 'login';
let progressChart = null;
const DEFAULT_API_BASE_URL = 'http://127.0.0.1:5000';

async function apiRequest(path, options = {}) {
    const response = await fetch(`${getApiBaseUrl()}${path}`, options);
    let payload = {};
    try {
        payload = await response.json();
    } catch (_) {
        payload = {};
    }
    if (!response.ok) {
        throw new Error(payload.error || payload.message || `Request failed: ${response.status}`);
    }
    return payload;
}

// =====================================================
// INITIALIZATION
// ===================================================== 

document.addEventListener('DOMContentLoaded', () => {
    initializeApiConfig();

    auth.onAuthStateChanged(user => {
        if (user) {
            currentUser = user;
            showNavigation();
            loadUserData();
            refreshEngagementBadges();
            goPage('dashboard');
        } else {
            currentUser = null;
            hideNavigation();
            goPage('login');
        }
    });
});

// =====================================================
// AUTHENTICATION
// =====================================================

async function login() {
    const email = document.getElementById('login_email').value;
    const password = document.getElementById('login_password').value;
    const loginBtn = document.getElementById('login-btn');

    if (!email || !password) {
        showError('Please enter email and password');
        return;
    }

    setLoading(loginBtn, true);
    try {
        await auth.signInWithEmailAndPassword(email, password);
        showSuccess('Login successful!');
    } catch (error) {
        showError(error.message);
    } finally {
        setLoading(loginBtn, false);
    }
}

async function signup() {
    const email = document.getElementById('signup_email').value;
    const password = document.getElementById('signup_password').value;
    const passwordConfirm = document.getElementById('signup_password_confirm').value;
    const fullName = document.getElementById('signup_fullname').value;
    const dob = document.getElementById('signup_dob').value;
    const gender = document.getElementById('signup_gender').value;
    const height = document.getElementById('signup_height').value;
    const weight = document.getElementById('signup_weight').value;
    const primaryGoal = document.getElementById('signup_primary_goal').value;
    const secondaryGoal = document.getElementById('signup_secondary_goal')?.value || '';
    const signupBtn = document.getElementById('signup-btn');

    if (!email || !password || !fullName) {
        showError('Please fill in all required fields');
        return;
    }

    if (password !== passwordConfirm) {
        showError('Passwords do not match');
        return;
    }

    setLoading(signupBtn, true);
    try {
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;

        const parsedHeight = height ? parseInt(height, 10) : null;
        const parsedWeight = weight ? parseInt(weight, 10) : null;
        const bmi = (parsedHeight && parsedWeight)
            ? +(parsedWeight / ((parsedHeight / 100) ** 2)).toFixed(2)
            : null;

        // Create user profile through backend API (bypasses strict Firestore client write rules)
        await apiRequest(`/profile/${user.uid}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                full_name: fullName,
                date_of_birth: dob || null,
                gender: gender || null,
                height: parsedHeight,
                weight: parsedWeight,
                bmi: bmi,
                primary_fitness_goal: primaryGoal || null,
                secondary_fitness_goal: secondaryGoal || null
            })
        });

        showSuccess('Account created successfully!');
        setTimeout(() => goPage('dashboard'), 1500);
    } catch (error) {
        showError(error.message);
    } finally {
        setLoading(signupBtn, false);
    }
}

function logout() {
    auth.signOut().then(() => {
        currentUser = null;
        goPage('login');
        hideNavigation();
    });
}

// =====================================================
// PAGE NAVIGATION
// =====================================================

function goPage(page) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(el => el.style.display = 'none');
    
    // Show selected page
    const pageEl = document.getElementById(page + '-page');
    if (pageEl) {
        pageEl.style.display = 'block';
        currentPage = page;

        // Update active state in nav
        document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active-nav'));
        const activeNav = document.getElementById('nav-' + page);
        if (activeNav) activeNav.classList.add('active-nav');

        // Load data for specific pages
        if (page === 'dashboard') {
            loadDashboardData();
        } else if (page === 'goals') {
            loadGoalsData();
        } else if (page === 'coach') {
            loadChallengesData();
        } else if (page === 'engagement') {
            loadEngagementData();
        } else if (page === 'profile') {
            loadProfileForm();
        } else if (page === 'signup') {
            nextWizardStep(1); // Reset wizard
        }
    }
}

function nextWizardStep(stepNum) {
    document.querySelectorAll('.wizard-step').forEach(el => el.style.display = 'none');
    const stepEl = document.getElementById('signup-step-' + stepNum);
    if (stepEl) stepEl.style.display = 'block';
}

function prevWizardStep(stepNum) {
    nextWizardStep(stepNum);
}

function setLoading(buttonElement, isLoading) {
    if (!buttonElement) return;
    const btnText = buttonElement.querySelector('.btn-text');
    const spinner = buttonElement.querySelector('.spinner');
    
    if (isLoading) {
        buttonElement.disabled = true;
        if (btnText) btnText.style.opacity = '0.5';
        if (spinner) spinner.style.display = 'inline-block';
    } else {
        buttonElement.disabled = false;
        if (btnText) btnText.style.opacity = '1';
        if (spinner) spinner.style.display = 'none';
    }
}

function showNavigation() {
    document.getElementById('navbar').style.display = 'block';
}

function hideNavigation() {
    document.getElementById('navbar').style.display = 'none';
}

function initializeApiConfig() {
    const input = document.getElementById('api-base-url');
    if (!input) return;
    input.value = getApiBaseUrl();
}

function getApiBaseUrl() {
    const saved = localStorage.getItem('api_base_url');
    return saved || DEFAULT_API_BASE_URL;
}

function saveApiBaseUrl() {
    const input = document.getElementById('api-base-url');
    if (!input) return;

    const value = input.value.trim().replace(/\/+$/, '');
    if (!value) {
        showError('Please enter a valid API URL.');
        return;
    }

    localStorage.setItem('api_base_url', value);
    showSuccess('API URL saved.');
}

// =====================================================
// DASHBOARD
// =====================================================

async function loadDashboardData() {
    if (!currentUser) return;

    try {
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        if (!userDoc.exists) return;

        const userData = userDoc.data();

        // Update user header
        const initials = (userData.full_name || 'U')
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase();

        document.getElementById('user-avatar-initial').textContent = initials;
        document.getElementById('user-name').textContent = userData.full_name || 'User';
        document.getElementById('user-email').textContent = userData.email;
        const primaryGoalEl = document.getElementById('user-goal-primary');
        const secondaryGoalEl = document.getElementById('user-goal-secondary');
        if (primaryGoalEl) {
            if (userData.primary_fitness_goal) {
                primaryGoalEl.style.display = 'inline-flex';
                primaryGoalEl.textContent = `Primary: ${formatGoalLabel(userData.primary_fitness_goal)}`;
            } else {
                primaryGoalEl.style.display = 'none';
            }
        }
        if (secondaryGoalEl) {
            if (userData.secondary_fitness_goal) {
                secondaryGoalEl.style.display = 'inline-flex';
                secondaryGoalEl.textContent = `Secondary: ${formatGoalLabel(userData.secondary_fitness_goal)}`;
            } else {
                secondaryGoalEl.style.display = 'none';
            }
        }

        // Update profile tab
        document.getElementById('info-fullname').textContent = userData.full_name || '-';
        document.getElementById('info-email').textContent = userData.email || '-';
        document.getElementById('info-dob').textContent = userData.date_of_birth || '-';
        document.getElementById('info-gender').textContent = userData.gender || '-';

        // Update health metrics
        document.getElementById('health-height').textContent = userData.height ? userData.height + ' cm' : '-';
        document.getElementById('health-weight').textContent = userData.weight ? userData.weight + ' kg' : '-';
        document.getElementById('health-bmi').textContent = userData.bmi ? userData.bmi.toFixed(1) : '-';

        // Load consolidated overview metrics from backend insights module
        await loadInsightSnapshot();

        // Load goals and achievements
        loadDashboardGoals();
        loadAchievementsData();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

async function loadDashboardGoals() {
    if (!currentUser) return;

    try {
        const goals = await db.collection('users').doc(currentUser.uid)
            .collection('goals').get();

        const goalsList = document.getElementById('dashboard-goals-list');
        goalsList.innerHTML = '';

        if (goals.empty) {
            goalsList.innerHTML = '<p class="empty-state">No goals set yet. Create your first goal to get started!</p>';
            return;
        }

        goals.forEach(doc => {
            const goal = doc.data();
            // Protect against dividing by zero
            const target = goal.target_value > 0 ? goal.target_value : 1;
            const progressPercent = Math.min((goal.current_value / target * 100), 100).toFixed(1);

            const goalCard = document.createElement('div');
            goalCard.className = 'goal-card';
            goalCard.innerHTML = `
                <h4>${goal.goal_type}</h4>
                <div class="goal-progress-bar">
                    <div class="goal-progress-fill" style="width: ${progressPercent}%"></div>
                </div>
                <div class="goal-progress-text">${goal.current_value} / ${goal.target_value} ${goal.unit}</div>
            `;
            goalsList.appendChild(goalCard);
        });
    } catch (error) {
        console.error('Error loading goals:', error);
    }
}

function switchDashboardTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.style.display = 'none');

    const button = event.target;
    button.classList.add('active');

    const contentId = 'tab-' + tab;
    const content = document.getElementById(contentId);
    if (content) {
        content.style.display = 'block';
    }
}

// =====================================================
// GOALS PAGE
// =====================================================

async function loadGoalsData() {
    if (!currentUser) return;

    try {
        const goals = await db.collection('users').doc(currentUser.uid).collection('goals').get();

        const goalsList = document.getElementById('goals-list');
        goalsList.innerHTML = '';

        if (goals.empty) {
            goalsList.innerHTML = '<p class="empty-state">No goals yet. Add your first goal!</p>';
            return;
        }

        // Calculate statistics
        let totalProgress = 0;
        let completedGoals = 0;
        let goalCount = 0;

        const goalCards = [];

        goals.forEach(doc => {
            const goal = doc.data();
            goalCount++;

            const progressPercent = goal.target_value > 0
                ? (goal.current_value / goal.target_value * 100)
                : 0;

            totalProgress += progressPercent;

            if (progressPercent >= 100) {
                completedGoals++;
            }

            const goalCard = document.createElement('div');
            goalCard.className = 'goal-card';
            goalCard.innerHTML = `
                <h4>${goal.goal_type.charAt(0).toUpperCase() + goal.goal_type.slice(1)}</h4>
                <div class="goal-progress-bar">
                    <div class="goal-progress-fill" style="width: ${Math.min(progressPercent, 100)}%"></div>
                </div>
                <div class="goal-progress-text">${Math.round(progressPercent)}% complete</div>
                <p style="margin-top: 8px; font-size: 12px; color: #999;">
                    ${goal.current_value} / ${goal.target_value} ${goal.unit}
                </p>
            `;
            goalsList.appendChild(goalCard);
        });

        // Update stats
        const avgProgress = goalCount > 0 ? Math.round(totalProgress / goalCount) : 0;
        document.getElementById('goals-completed').textContent = `${completedGoals}/${goalCount}`;
        document.getElementById('goals-avg-progress').textContent = avgProgress + '%';
        document.getElementById('goals-active-count').textContent = goalCount;
        await loadInsightSnapshot();

        // Load activities and achievements
        loadActivitiesData();
        loadAchievementsData();

        // Load progress chart
        loadProgressChart();

    } catch (error) {
        console.error('Error loading goals data:', error);
    }
}

async function loadActivitiesData() {
    if (!currentUser) return;

    try {
        const snapshot = await db.collection('users').doc(currentUser.uid)
            .collection('activities')
            .orderBy('date', 'desc')
            .limit(10)
            .get();
        const allActivities = Array.from(snapshot.docs).map(doc => doc.data());
        const activitiesList = document.getElementById('activities-list');
        if (!activitiesList) return;

        // Render initially
        renderActivities(activitiesList, allActivities);

        // Setup filter logic
        const searchInput = document.querySelector('.search-input');
        const typeFilter = document.querySelector('.search-filter');

        const filterActivities = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const typeValue = typeFilter.value.toLowerCase();
            
            const filtered = allActivities.filter(act => {
                const activityType = (act.activity_type || '').toLowerCase();
                const notes = (act.notes || '').toLowerCase();
                const matchesSearch = activityType.includes(searchTerm) || notes.includes(searchTerm);
                const matchesType = typeValue === 'all activities' || activityType.includes(typeValue);
                return matchesSearch && matchesType;
            });
            renderActivities(activitiesList, filtered);
        };

        if (searchInput && !searchInput.dataset.bound) {
            searchInput.dataset.bound = '1';
            searchInput.addEventListener('input', filterActivities);
        }
        if (typeFilter && !typeFilter.dataset.bound) {
            typeFilter.dataset.bound = '1';
            typeFilter.addEventListener('change', filterActivities);
        }

    } catch (error) {
        console.error('Error loading activities:', error);
    }
}

function renderActivities(container, activities) {
    container.innerHTML = '';
    if (activities.length === 0) {
        container.innerHTML = '<p class="empty-state">No activities match your filters.</p>';
        return;
    }
    
    activities.forEach(activity => {
        const date = new Date(activity.date).toLocaleDateString();

        const activityEl = document.createElement('div');
        activityEl.className = 'activity-item';
        activityEl.style.cssText = `
            padding: 16px;
            border-left: 4px solid #4a5ff7;
            background: rgba(255,255,255,0.05);
            border-radius: 8px;
            margin-bottom: 12px;
        `;
        activityEl.innerHTML = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                <strong>${activity.activity_type}</strong>
                <span style="color: #999; font-size: 12px;">${date}</span>
            </div>
            <div style="font-size: 13px; color: #aaa;">
                Duration: ${activity.duration_minutes} min | 
                Steps: ${activity.steps || 0} | 
                Calories: ${activity.calories_burned || 0}
            </div>
        `;
        container.appendChild(activityEl);
    });
}

async function loadProgressChart() {
    if (!currentUser) return;

    try {
        const activities = await db.collection('users').doc(currentUser.uid)
            .collection('activities').get();

        // Group by date
        const dailyData = {};
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            dailyData[dateStr] = { steps: 0, calories: 0, water: 0 };
        }

        activities.forEach(doc => {
            const activity = doc.data();
            const date = activity.date;
            if (dailyData[date]) {
                dailyData[date].steps += activity.steps || 0;
                dailyData[date].calories += activity.calories_burned || 0;
            }
        });

        const labels = Object.keys(dailyData).map(d =>
            new Date(d).toLocaleDateString('en-US', { weekday: 'short' })
        );
        const stepData = Object.values(dailyData).map(d => d.steps);
        const calorieData = Object.values(dailyData).map(d => d.calories);

        // Check if all data is zero
        const hasData = stepData.some(v => v > 0) || calorieData.some(v => v > 0);

        const ctx = document.getElementById('progressChart');
        if (!ctx) return;

        if (!hasData) {
            const parent = ctx.parentElement;
            let emptyState = document.getElementById('chart-empty-state');
            if (!emptyState) {
                emptyState = document.createElement('p');
                emptyState.id = 'chart-empty-state';
                emptyState.className = 'empty-state';
                emptyState.textContent = 'No progress data found for the past 7 days. Log some activities!';
                parent.appendChild(emptyState);
                ctx.style.display = 'none';
            }
            return;
        } else {
            const emptyState = document.getElementById('chart-empty-state');
            if (emptyState) emptyState.remove();
            ctx.style.display = 'block';
        }

        if (progressChart) {
            progressChart.destroy();
        }

        progressChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Steps',
                        data: stepData,
                        borderColor: '#64b5f6',
                        backgroundColor: 'rgba(100, 181, 246, 0.1)',
                        tension: 0.4,
                        fill: false
                    },
                    {
                        label: 'Calories',
                        data: calorieData,
                        borderColor: '#ef5350',
                        backgroundColor: 'rgba(239, 83, 80, 0.1)',
                        tension: 0.4,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error loading progress chart:', error);
    }
}

function switchGoalsTab(tab) {
    document.querySelectorAll('.goals-tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.goals-tab-content').forEach(content => content.style.display = 'none');

    const button = event.target;
    button.classList.add('active');

    const contentId = tab + '-tab-content';
    const content = document.getElementById(contentId);
    if (content) {
        content.style.display = 'block';
    }
}

// =====================================================
// MODALS & DATA ENTRY
// =====================================================

function closeModals() {
    closeActivityModal();
    closeAddGoalModal();
}

function showAddActivityModal() {
    document.getElementById('activity-modal').style.display = 'flex';
    document.getElementById('modal-overlay').style.display = 'block';
}

function closeActivityModal() {
    const modal = document.getElementById('activity-modal');
    if(modal) modal.style.display = 'none';
    const overlay = document.getElementById('modal-overlay');
    if(overlay) overlay.style.display = 'none';
}

function showAddGoalModal() {
    document.getElementById('goal-modal').style.display = 'flex';
    document.getElementById('modal-overlay').style.display = 'block';
}

function closeAddGoalModal() {
    const modal = document.getElementById('goal-modal');
    if(modal) modal.style.display = 'none';
    const overlay = document.getElementById('modal-overlay');
    if(overlay) overlay.style.display = 'none';
}

async function addGoal(e) {
    e.preventDefault();
    if (!currentUser) return;

    const goalType = document.getElementById('goal_type').value;
    const targetValue = parseFloat(document.getElementById('goal_target').value) || 0;
    const unit = document.getElementById('goal_unit').value;

    if (!goalType || !targetValue || !unit) {
        showError('Please fill in all goal fields');
        return;
    }

    try {
        await apiRequest(`/goals/${currentUser.uid}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                goal_type: goalType,
                target_value: targetValue,
                current_value: 0,
                unit: unit
            })
        });

        closeAddGoalModal();
        showSuccess('Goal created successfully!');
        loadGoalsData(); // Refresh the goals list
        
        // Reset form
        e.target.reset();
    } catch (error) {
        showError('Error creating goal: ' + error.message + '. Ensure backend is running.');
    }
}

async function addActivity(e) {
    e.preventDefault();

    if (!currentUser) return;

    const activityType = document.getElementById('activity_type').value;
    const steps = parseInt(document.getElementById('activity_steps').value) || 0;
    const duration = parseInt(document.getElementById('activity_duration').value) || 0;
    const calories = parseInt(document.getElementById('activity_calories').value) || 0;
    const distance = parseFloat(document.getElementById('activity_distance').value) || 0;
    const notes = document.getElementById('activity_notes').value;

    if (!activityType || !duration) {
        showError('Please fill in required fields');
        return;
    }

    try {
        await apiRequest(`/activity/${currentUser.uid}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                activity_type: activityType,
                steps: steps,
                duration_minutes: duration,
                calories_burned: calories,
                distance_km: distance,
                notes: notes,
                date: new Date().toISOString().split('T')[0]
            })
        });

        closeActivityModal();
        showSuccess('Activity logged successfully!');
        loadGoalsData();
        loadAchievementsData();

        // Reset form
        const modalForm = document.querySelector('#activity-modal .modal-form');
        if (modalForm) modalForm.reset();
    } catch (error) {
        showError('Error logging activity: ' + error.message + '. Ensure backend is running.');
    }
}

// =====================================================
// PROFILE
// =====================================================

async function loadProfileForm() {
    if (!currentUser) return;

    try {
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        if (!userDoc.exists) return;

        const userData = userDoc.data();

        document.getElementById('profile_fullname').value = userData.full_name || '';
        document.getElementById('profile_email').value = userData.email || '';
        document.getElementById('profile_dob').value = userData.date_of_birth || '';
        document.getElementById('profile_gender').value = userData.gender || '';
        document.getElementById('profile_height').value = userData.height || '';
        document.getElementById('profile_weight').value = userData.weight || '';
        document.getElementById('profile_primary_goal').value = userData.primary_fitness_goal || '';
        document.getElementById('profile_secondary_goal').value = userData.secondary_fitness_goal || '';

        if (userData.height && userData.weight) {
            const bmi = (userData.weight / ((userData.height / 100) ** 2)).toFixed(1);
            document.getElementById('profile_bmi').value = bmi;
        }

        // Update BMI on weight or height change
        document.getElementById('profile_height').addEventListener('change', updateBMI);
        document.getElementById('profile_weight').addEventListener('change', updateBMI);
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

function updateBMI() {
    const height = parseFloat(document.getElementById('profile_height').value);
    const weight = parseFloat(document.getElementById('profile_weight').value);

    if (height && weight) {
        const bmi = (weight / ((height / 100) ** 2)).toFixed(1);
        document.getElementById('profile_bmi').value = bmi;
    }
}

async function updateProfile(e) {
    e.preventDefault();

    if (!currentUser) return;

    const fullName = document.getElementById('profile_fullname').value;
    const dob = document.getElementById('profile_dob').value;
    const gender = document.getElementById('profile_gender').value;
    const height = parseInt(document.getElementById('profile_height').value) || null;
    const weight = parseInt(document.getElementById('profile_weight').value) || null;
    const primaryGoal = document.getElementById('profile_primary_goal').value;
    const secondaryGoal = document.getElementById('profile_secondary_goal').value;

    let bmi = null;
    if (height && weight) {
        bmi = weight / ((height / 100) ** 2);
    }

    try {
        await apiRequest(`/profile/${currentUser.uid}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                full_name: fullName,
                date_of_birth: dob || null,
                gender: gender || null,
                height: height,
                weight: weight,
                bmi: bmi,
                primary_fitness_goal: primaryGoal || null,
                secondary_fitness_goal: secondaryGoal || null
            })
        });

        showSuccess('Profile updated successfully!');
        setTimeout(() => goPage('dashboard'), 1500);
    } catch (error) {
        showError('Error updating profile: ' + error.message);
    }
}

async function loadUserData() {
    if (!currentUser) return;

    try {
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        if (userDoc.exists) {
            const userData = userDoc.data();
            const initials = (userData.full_name || 'U')
                .split(' ')
                .map(n => n[0] || '')
                .join('')
                .toUpperCase()
                .substring(0, 2);

            document.getElementById('user-avatar-initial').textContent = initials;
        }
    } catch (error) {
        console.error('Error loading user:', error);
    }
}

// =====================================================
// ADAPTIVE COACH + CHALLENGES
// =====================================================

async function generateDailyPlan() {
    if (!currentUser) return;

    const focus = document.getElementById('coach-focus').value || 'endurance';
    const minutesInput = parseInt(document.getElementById('coach-minutes').value, 10);
    const minutes = Number.isNaN(minutesInput) ? 40 : minutesInput;

    try {
        const response = await fetch(
            `${getApiBaseUrl()}/coach/${currentUser.uid}/daily-plan?focus=${encodeURIComponent(focus)}&minutes=${minutes}`
        );
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Unable to generate plan');
        }

        renderDailyPlan(data.recommendation);
        showSuccess('Adaptive plan generated successfully!');
    } catch (error) {
        showError('Failed to generate plan: ' + error.message);
    }
}

function renderDailyPlan(recommendation) {
    const resultEl = document.getElementById('coach-plan-result');
    if (!resultEl || !recommendation) return;

    const blocksHtml = (recommendation.plan_blocks || [])
        .map(block => `
            <div class="plan-block">
                <strong>${planBlockTitle(block.segment)} - ${block.minutes} min</strong>
                <p>${block.details}</p>
                <small style="color:#8c8c8c;">${planBlockPurpose(block.segment)}</small>
            </div>
        `)
        .join('');

    resultEl.innerHTML = `
        <div class="coach-meta">
            <span class="coach-badge">Readiness: ${recommendation.readiness_score}</span>
            <span class="coach-badge">Intensity: ${capitalize(recommendation.suggested_intensity)}</span>
            <span class="coach-badge">Hydration: ${recommendation.hydration_target_ml} ml</span>
        </div>
        <p style="margin: 0 0 10px 0; color: #818181; font-size: 13px;">Readiness is based on your recent activity load and recovery balance.</p>
        <p style="margin-bottom: 12px; color: #666;">${recommendation.recovery_tip}</p>
        ${blocksHtml}
    `;
}

async function generateChallenge(challengeType) {
    if (!currentUser) return;

    try {
        const response = await fetch(`${getApiBaseUrl()}/challenges/${currentUser.uid}/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ challenge_type: challengeType })
        });
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Unable to generate challenge');
        }

        showSuccess('Challenge generated!');
        loadChallengesData();
    } catch (error) {
        showError('Failed to generate challenge: ' + error.message);
    }
}

async function loadChallengesData() {
    if (!currentUser) return;

    try {
        const response = await fetch(`${getApiBaseUrl()}/challenges/${currentUser.uid}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Unable to load challenges');
        }

        renderChallenges(data.challenges || []);
    } catch (error) {
        showError('Failed to load challenges: ' + error.message);
    }
}

// =====================================================
// ENGAGEMENT HUB
// =====================================================

async function loadEngagementData() {
    if (!currentUser) return;
    try {
        const [nutritionRes, notificationsRes, feedRes] = await Promise.all([
            apiRequest(`/engagement/${currentUser.uid}/nutrition`),
            apiRequest(`/engagement/${currentUser.uid}/notifications`),
            apiRequest('/engagement/feed')
        ]);

        const nutritionEntries = nutritionRes.entries || [];
        const reminders = notificationsRes.notifications || [];
        renderNutritionList(nutritionEntries);
        renderNotificationsList(reminders);
        renderCommunityFeed(feedRes.feed || []);
        updateEngagementBadges(nutritionEntries, reminders);
    } catch (error) {
        showError('Failed to load engagement data: ' + error.message);
    }
}

async function refreshEngagementBadges() {
    if (!currentUser) return;
    try {
        const [nutritionRes, notificationsRes] = await Promise.all([
            apiRequest(`/engagement/${currentUser.uid}/nutrition`),
            apiRequest(`/engagement/${currentUser.uid}/notifications`)
        ]);
        updateEngagementBadges(nutritionRes.entries || [], notificationsRes.notifications || []);
    } catch (error) {
        console.error('Unable to refresh engagement badges:', error);
    }
}

async function addNutritionEntry(e) {
    e.preventDefault();
    if (!currentUser) return;

    const food = document.getElementById('nutrition_food').value.trim();
    const calories = parseInt(document.getElementById('nutrition_calories').value, 10) || 0;
    const mealType = document.getElementById('nutrition_meal').value;

    if (!food) {
        showError('Food item is required');
        return;
    }

    try {
        await apiRequest(`/engagement/${currentUser.uid}/nutrition`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                food_item: food,
                calories: calories,
                meal_type: mealType,
                date: new Date().toISOString().split('T')[0]
            })
        });
        showSuccess('Nutrition entry saved');
        e.target.reset();
        loadEngagementData();
    } catch (error) {
        showError('Failed to save nutrition entry: ' + error.message);
    }
}

async function createReminder(e) {
    e.preventDefault();
    if (!currentUser) return;

    const title = document.getElementById('reminder_title').value.trim();
    const message = document.getElementById('reminder_message').value.trim();

    if (!title || !message) {
        showError('Please fill reminder title and message');
        return;
    }

    try {
        await apiRequest(`/engagement/${currentUser.uid}/notifications`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: title,
                message: message,
                type: 'reminder'
            })
        });
        showSuccess('Reminder created');
        e.target.reset();
        loadEngagementData();
    } catch (error) {
        showError('Failed to create reminder: ' + error.message);
    }
}

async function postCommunityUpdate(e) {
    e.preventDefault();
    if (!currentUser) return;

    const activityType = document.getElementById('community_activity_type').value;
    const content = document.getElementById('community_content').value.trim();

    if (!content) {
        showError('Please write an update before posting');
        return;
    }

    try {
        await apiRequest(`/engagement/${currentUser.uid}/updates`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                activity_type: activityType,
                content: content
            })
        });
        showSuccess('Update posted to community feed');
        e.target.reset();
        loadEngagementData();
    } catch (error) {
        showError('Failed to post update: ' + error.message);
    }
}

function renderNutritionList(entries) {
    const container = document.getElementById('nutrition-list');
    if (!container) return;
    container.innerHTML = '';

    if (!entries.length) {
        container.innerHTML = '<p class="empty-state">No nutrition entries yet.</p>';
        return;
    }

    entries
        .slice()
        .reverse()
        .slice(0, 6)
        .forEach(item => {
            const row = document.createElement('div');
            row.className = 'engagement-item';
            row.innerHTML = `
                <strong>${escapeHtml(item.food_item || 'Food entry')}</strong>
                <span>${Number(item.calories || 0)} kcal • ${capitalize(item.meal_type || 'snack')}</span>
            `;
            container.appendChild(row);
        });
}

function renderNotificationsList(notifications) {
    const container = document.getElementById('notifications-list');
    if (!container) return;
    container.innerHTML = '';

    if (!notifications.length) {
        container.innerHTML = '<p class="empty-state">No reminders yet.</p>';
        return;
    }

    notifications
        .slice()
        .reverse()
        .slice(0, 6)
        .forEach(item => {
            const row = document.createElement('div');
            row.className = `engagement-item reminder-item ${item.read ? 'reminder-read' : ''}`;
            const markReadBtn = (!item.read && item.id)
                ? `<button type="button" class="btn btn-secondary btn-sm" onclick="markReminderAsRead('${item.id}')">Mark as read</button>`
                : '<span class="reminder-read-label">Read</span>';
            row.innerHTML = `
                <div class="reminder-top-row">
                    <strong>${escapeHtml(item.title || 'Reminder')}</strong>
                    ${markReadBtn}
                </div>
                <span>${escapeHtml(item.message || '')}</span>
            `;
            container.appendChild(row);
        });
}

async function markReminderAsRead(notificationId) {
    if (!currentUser || !notificationId) return;

    try {
        await apiRequest(`/engagement/${currentUser.uid}/notifications/${notificationId}/read`, {
            method: 'POST'
        });
        await loadEngagementData();
    } catch (error) {
        showError('Failed to mark reminder as read: ' + error.message);
    }
}

function renderCommunityFeed(feed) {
    const container = document.getElementById('community-feed');
    if (!container) return;
    container.innerHTML = '';

    if (!feed.length) {
        container.innerHTML = '<p class="empty-state">No community updates yet.</p>';
        return;
    }

    feed
        .slice(0, 8)
        .forEach(item => {
            const row = document.createElement('div');
            row.className = 'engagement-item';
            row.innerHTML = `
                <strong>${capitalize(item.activity_type || 'activity')} by ${escapeHtml(item.uid || 'user')}</strong>
                <span>${escapeHtml(item.content || '')}</span>
            `;
            container.appendChild(row);
        });
}

function renderChallenges(challenges) {
    const list = document.getElementById('challenges-list');
    if (!list) return;

    list.innerHTML = '';

    if (!challenges.length) {
        list.innerHTML = '<p class="empty-state">No challenges yet. Generate one to get started.</p>';
        return;
    }

    challenges.forEach(item => {
        const card = document.createElement('div');
        card.className = 'goal-card';
        card.innerHTML = `
            <h4>${item.title || 'Challenge'}</h4>
            <p style="margin-bottom: 8px; color: #666;">${item.description || ''}</p>
            <div class="goal-progress-bar">
                <div class="goal-progress-fill" style="width: ${Math.min(item.progress_percent || 0, 100)}%"></div>
            </div>
            <div class="goal-progress-text">${item.current_value || 0} / ${item.target_value || 0} ${item.unit || ''}</div>
            <p style="font-size: 12px; margin-top: 8px; color: #999;">Status: ${capitalize(item.status || 'active')}</p>
            <div class="inline-checkin">
                <input type="number" min="1" step="1" value="1000" class="form-input challenge-increment-input">
                <button class="btn btn-primary btn-sm" onclick="checkinChallenge('${item.id}', this)">+ Check-in</button>
            </div>
        `;
        list.appendChild(card);
    });
}

async function checkinChallenge(challengeId, triggerBtn) {
    if (!currentUser) return;

    const card = triggerBtn?.closest('.goal-card');
    const inputEl = card?.querySelector('.challenge-increment-input');
    const incrementInput = inputEl?.value || '';

    const increment = parseInt(incrementInput, 10);
    if (Number.isNaN(increment) || increment <= 0) {
        showError('Please enter a valid positive number.');
        return;
    }

    try {
        const response = await fetch(`${getApiBaseUrl()}/challenges/${currentUser.uid}/${challengeId}/checkin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ increment: increment })
        });
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Unable to update challenge');
        }

        showSuccess('Challenge updated!');
        loadChallengesData();
    } catch (error) {
        showError('Failed to update challenge: ' + error.message);
    }
}

function capitalize(text) {
    if (!text || typeof text !== 'string') return '';
    return text.charAt(0).toUpperCase() + text.slice(1);
}

// =====================================================
// ACHIEVEMENTS
// =====================================================

async function loadAchievementsData() {
    if (!currentUser) return;

    try {
        const activitiesSnapshot = await db.collection('users').doc(currentUser.uid).collection('activities').get();
        const goalsSnapshot = await db.collection('users').doc(currentUser.uid).collection('goals').get();
        
        let totalActivities = activitiesSnapshot.size;
        let totalDistance = 0;
        activitiesSnapshot.forEach(doc => {
            const act = doc.data();
            if (act.distance_km) totalDistance += parseFloat(act.distance_km);
        });

        let completedGoals = 0;
        goalsSnapshot.forEach(doc => {
            const goal = doc.data();
            if (goal.current_value >= goal.target_value && goal.target_value > 0) {
                completedGoals++;
            }
        });

        const achievementsList = document.getElementById('achievements-list');
        if (!achievementsList) return;
        achievementsList.innerHTML = '';

        const achievements = [
            {
                id: 'first_steps',
                title: 'First Steps',
                desc: 'Log your first activity',
                icon: '🏃',
                unlocked: totalActivities >= 1
            },
            {
                id: 'getting_serious',
                title: 'Getting Serious',
                desc: 'Log 5 activities',
                icon: '🔥',
                unlocked: totalActivities >= 5
            },
            {
                id: 'marathoner',
                title: 'Marathoner',
                desc: 'Log 42km total distance',
                icon: '🏅',
                unlocked: totalDistance >= 42
            },
            {
                id: 'goal_getter',
                title: 'Goal Getter',
                desc: 'Complete a custom goal',
                icon: '🎯',
                unlocked: completedGoals >= 1
            }
        ];

        achievements.forEach(ach => {
            const card = document.createElement('div');
            card.className = `achievement-card ${ach.unlocked ? 'unlocked' : ''}`;
            card.innerHTML = `
                <div class="achievement-icon">${ach.icon}</div>
                <h4>${ach.title}</h4>
                <p>${ach.desc}</p>
            `;
            achievementsList.appendChild(card);
        });
        const unlockedCount = achievements.filter(ach => ach.unlocked).length;
        const achStatEl = document.getElementById('stat-achievements');
        if (achStatEl) achStatEl.textContent = unlockedCount;

    } catch (error) {
        console.error('Error loading achievements:', error);
    }
}

function calculateCurrentStreak(activities) {
    if (!activities || !activities.length) return 0;
    const dates = new Set(
        activities
            .map(a => a.date)
            .filter(Boolean)
    );
    let streak = 0;
    const current = new Date();
    while (true) {
        const iso = current.toISOString().split('T')[0];
        if (!dates.has(iso)) break;
        streak += 1;
        current.setDate(current.getDate() - 1);
    }
    return streak;
}

function planBlockTitle(segment) {
    const names = {
        warmup: 'Prime',
        main: 'Build',
        cooldown: 'Recover'
    };
    return names[segment] || capitalize(segment || 'Block');
}

function planBlockPurpose(segment) {
    const purpose = {
        warmup: 'Raise heart rate gradually and prepare joints.',
        main: 'Main training stimulus aligned with your goal.',
        cooldown: 'Lower stress response and improve recovery.'
    };
    return purpose[segment] || 'Focused training step.';
}

function formatGoalLabel(goalValue) {
    return String(goalValue || '')
        .split('_')
        .filter(Boolean)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

async function loadInsightSnapshot() {
    if (!currentUser) return;

    try {
        const data = await apiRequest(`/insights/${currentUser.uid}/snapshot`);
        if (!data?.success) return;

        const overview = data.overview || {};
        const tracker = data.tracker || {};

        const workoutsEl = document.getElementById('stat-workouts');
        const caloriesEl = document.getElementById('stat-calories');
        const streakEl = document.getElementById('stat-streak');
        const achievementsEl = document.getElementById('stat-achievements');

        if (workoutsEl) workoutsEl.textContent = overview.workouts_completed || 0;
        if (caloriesEl) caloriesEl.textContent = Number(overview.calories_burned || 0).toLocaleString();
        if (streakEl) streakEl.textContent = `${overview.current_streak_days || 0} days`;
        if (achievementsEl) achievementsEl.textContent = overview.achievements_unlocked || 0;

        const completedEl = document.getElementById('goals-completed');
        const avgEl = document.getElementById('goals-avg-progress');
        const activeEl = document.getElementById('goals-active-count');
        const goalsStreakEl = document.getElementById('goals-streak');

        if (completedEl) {
            completedEl.textContent = `${tracker.completed_goals || 0}/${tracker.total_goals || 0}`;
        }
        if (avgEl) avgEl.textContent = `${tracker.average_goal_progress_percent || 0}%`;
        if (activeEl) activeEl.textContent = tracker.active_goals || 0;
        if (goalsStreakEl) goalsStreakEl.textContent = tracker.day_streak || 0;
    } catch (error) {
        console.error('Error loading insights snapshot:', error);
    }
}

function updateEngagementBadges(nutritionEntries, reminders) {
    const reminderBadge = document.getElementById('engagement-reminder-badge');
    const nutritionBadge = document.getElementById('engagement-nutrition-badge');

    const unreadCount = (reminders || []).filter(item => item && item.read !== true).length;
    const today = new Date().toISOString().split('T')[0];
    const todayNutritionCount = (nutritionEntries || []).filter(item => (item?.date || '') === today).length;

    if (reminderBadge) reminderBadge.textContent = unreadCount;
    if (nutritionBadge) nutritionBadge.textContent = todayNutritionCount;
}

// =====================================================
// NOTIFICATIONS
// ===================================================== 

function showError(message) {
    // You can replace this with a toast notification library
    const alertEl = document.createElement('div');
    alertEl.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #f44336;
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        max-width: 400px;
    `;
    alertEl.textContent = message;
    document.body.appendChild(alertEl);

    setTimeout(() => alertEl.remove(), 3000);
}

function showSuccess(message) {
    const alertEl = document.createElement('div');
    alertEl.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4caf50;
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        max-width: 400px;
    `;
    alertEl.textContent = message;
    document.body.appendChild(alertEl);

    setTimeout(() => alertEl.remove(), 3000);
}

// =====================================================
// UTILITIES
// ===================================================== 

function getCurrentDate() {
    return new Date().toISOString().split('T')[0];
}
