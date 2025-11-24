// Global variables
let scheduleData = {};
let currentDate = new Date('2024-11-01');
let floatingTexts = [];
let logoExploded = false;
let sleepTimer = null;
let sleepTimeout = null;
let userState = null;
const SLEEP_DELAY = 60000; // 1 minute in milliseconds

// User state management
const UserState = {
    currentMonth: null,
    searchResults: null,
    dayInput: null,
    floatingTextsPositions: null
};

// Group colors for schedule items
const groupColors = {
    "Opiskelijat": "#4f6df5",
    "Kilpis Safarit": "#e74c3c",
    "Ruokinta+Ajelu": "#2ecc71",
    "KILPIS SANTA": "#9b59b6",
    "CAHKAL": "#e67e22",
    "REINDEER CAMP": "#34495e",
    "kilpis Adult": "#1abc9c",
    "Jouluaatto-ohjelma": "#d35400",
    "BRASSIT": "#7f8c8d",
    "CAHKAL / SINIKKA 12-PAX": "#c0392b"
};

// Calendar-related texts for floating elements
const calendarTexts = [
    "SCHEDULE", "APPOINTMENTS", "EVENTS", "MEETINGS", "TASKS",
    "DEADLINES", "PLANS", "BOOKINGS", "RESERVATIONS", "REMINDERS",
    "Work Dates", "2024", "NOVEMBER", "DECEMBER", "TIME"
];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Load schedule data
    fetch('schedule.json')
        .then(response => response.json())
        .then(data => {
            scheduleData = data.schedule;
        })
        .catch(error => {
            console.error('Error loading schedule data:', error);
        });

    // Add click event to logo splash
    const logoSplash = document.getElementById('logo-splash');
    const logo = document.getElementById('main-logo');
    
    logoSplash.addEventListener('click', handleLogoClick);
    logo.addEventListener('click', handleLogoClick);
    
    // Initialize user state
    userState = { ...UserState };
});

// Handle logo click (both initial and sleep resume)
function handleLogoClick() {
    if (logoExploded) {
        // Resume from sleep
        resumeFromSleep();
    } else {
        // Initial explosion
        explodeLogo();
    }
}

// Explode logo and reveal calendar
function explodeLogo() {
    if (logoExploded) return;
    logoExploded = true;
    
    const logoTexts = document.querySelectorAll('.logo-text');
    const logoSplash = document.getElementById('logo-splash');
    
    // Animate each letter flying out
    logoTexts.forEach((text, index) => {
        const angle = (index / logoTexts.length) * Math.PI * 2;
        const distance = 1000;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;
        const rotation = (Math.random() - 0.5) * 720;
        
        text.style.setProperty('--tx', `${tx}px`);
        text.style.setProperty('--ty', `${ty}px`);
        text.style.setProperty('--r', `${rotation}deg`);
        text.style.animation = `fly-out 1s ease-in-out forwards`;
        text.style.animationDelay = `${index * 0.1}s`;
    });
    
    // Fade out the splash screen
    setTimeout(() => {
        logoSplash.style.opacity = '0';
        setTimeout(() => {
            logoSplash.style.display = 'none';
            showCalendarInterface();
        }, 500);
    }, 1000);
}

// Show the main calendar interface
function showCalendarInterface() {
    const calendarInterface = document.getElementById('calendar-interface');
    calendarInterface.classList.remove('hidden');
    
    // Initialize calendar functionality
    createFloatingTexts();
    startFloatingAnimation();
    updateMonthDisplay();
    
    // Add event listeners for calendar functionality
    document.getElementById('search-btn').addEventListener('click', searchDay);
    document.getElementById('day-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') searchDay();
    });
    document.getElementById('prev-month').addEventListener('click', previousMonth);
    document.getElementById('next-month').addEventListener('click', nextMonth);
    
    // Prevent non-numeric input
    document.getElementById('day-input').addEventListener('input', function(e) {
        this.value = this.value.replace(/[^0-9]/g, '');
        if (this.value > 31) this.value = 31;
        if (this.value < 1) this.value = '';
    });
    
    // Start sleep timer
    startSleepTimer();
    
    // Add activity listeners to reset sleep timer
    addActivityListeners();
}

// Start sleep timer
function startSleepTimer() {
    resetSleepTimer();
    updateTimerProgress(100);
    
    // Show timer briefly
    const sleepTimerElement = document.getElementById('sleep-timer');
    sleepTimerElement.classList.add('visible');
    setTimeout(() => {
        sleepTimerElement.classList.remove('visible');
    }, 3000);
}

// Reset sleep timer on user activity
function resetSleepTimer() {
    // Clear existing timeouts
    if (sleepTimeout) {
        clearTimeout(sleepTimeout);
    }
    if (sleepTimer) {
        clearInterval(sleepTimer);
    }
    
    // Start new sleep countdown
    sleepTimeout = setTimeout(goToSleep, SLEEP_DELAY);
    
    // Update progress bar
    let timeLeft = SLEEP_DELAY;
    sleepTimer = setInterval(() => {
        timeLeft -= 1000;
        const progress = (timeLeft / SLEEP_DELAY) * 100;
        updateTimerProgress(progress);
        
        if (timeLeft <= 10000) { // Show timer when 10 seconds left
            document.getElementById('sleep-timer').classList.add('visible');
        }
    }, 1000);
}

// Update timer progress bar
function updateTimerProgress(percent) {
    const progressBar = document.getElementById('timer-progress');
    progressBar.style.width = percent + '%';
    
    // Change color when low
    if (percent < 20) {
        progressBar.style.background = 'linear-gradient(90deg, #e74c3c, #c0392b)';
    } else {
        progressBar.style.background = 'linear-gradient(90deg, #4f6df5, #764ba2)';
    }
}

// Add activity listeners to reset sleep timer
function addActivityListeners() {
    const activities = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    
    activities.forEach(activity => {
        document.addEventListener(activity, resetSleepTimer, { passive: true });
    });
}

// Go to sleep (return to logo)
function goToSleep() {
    // Save current state
    saveUserState();
    
    // Hide calendar interface
    const calendarInterface = document.getElementById('calendar-interface');
    calendarInterface.classList.add('hidden');
    
    // Show logo splash with sleep styling
    const logoSplash = document.getElementById('logo-splash');
    const sleepMessage = document.getElementById('sleep-message');
    
    logoSplash.classList.add('sleeping');
    sleepMessage.style.display = 'block';
    logoSplash.style.display = 'flex';
    logoSplash.style.opacity = '1';
    
    // Clear any existing animations
    clearTimeout(sleepTimeout);
    clearInterval(sleepTimer);
    
    // Hide timer
    document.getElementById('sleep-timer').classList.remove('visible');
}

// Save user state before sleeping
function saveUserState() {
    userState = {
        currentMonth: new Date(currentDate),
        searchResults: document.getElementById('results').innerHTML,
        dayInput: document.getElementById('day-input').value,
        floatingTextsPositions: floatingTexts.map(text => ({
            x: text.x,
            y: text.y,
            vx: text.vx,
            vy: text.vy
        }))
    };
}

// Resume from sleep
function resumeFromSleep() {
    const logoSplash = document.getElementById('logo-splash');
    const sleepMessage = document.getElementById('sleep-message');
    
    // Hide logo splash
    logoSplash.style.opacity = '0';
    setTimeout(() => {
        logoSplash.style.display = 'none';
        logoSplash.classList.remove('sleeping');
        sleepMessage.style.display = 'none';
        
        // Show calendar interface
        const calendarInterface = document.getElementById('calendar-interface');
        calendarInterface.classList.remove('hidden');
        
        // Restore state
        restoreUserState();
        
        // Restart sleep timer
        startSleepTimer();
    }, 500);
}

// Restore user state after sleep
function restoreUserState() {
    if (userState.currentMonth) {
        currentDate = new Date(userState.currentMonth);
        updateMonthDisplay();
    }
    
    if (userState.dayInput) {
        document.getElementById('day-input').value = userState.dayInput;
    }
    
    if (userState.searchResults) {
        const resultsDiv = document.getElementById('results');
        resultsDiv.innerHTML = userState.searchResults;
        if (userState.searchResults.includes('results-header')) {
            resultsDiv.style.display = 'block';
        }
    }
    
    if (userState.floatingTextsPositions && floatingTexts.length > 0) {
        userState.floatingTextsPositions.forEach((pos, index) => {
            if (floatingTexts[index]) {
                floatingTexts[index].x = pos.x;
                floatingTexts[index].y = pos.y;
                floatingTexts[index].vx = pos.vx;
                floatingTexts[index].vy = pos.vy;
            }
        });
    }
}

// [Rest of the existing functions remain the same - createFloatingTexts, startFloatingAnimation, month navigation, search functions, etc.]

// Create floating text elements
function createFloatingTexts() {
    const container = document.getElementById('floating-texts');
    
    // Create 12 floating text elements
    for (let i = 0; i < 12; i++) {
        const text = document.createElement('div');
        text.className = 'floating-text';
        text.textContent = calendarTexts[i % calendarTexts.length];
        text.style.opacity = Math.random() * 0.1 + 0.05;
        text.style.fontSize = (Math.random() * 3 + 2) + 'em';
        container.appendChild(text);
        
        const textObj = {
            element: text,
            x: Math.random() * (window.innerWidth - 200),
            y: Math.random() * (window.innerHeight - 100),
            vx: (Math.random() - 0.5) * 0.8,
            vy: (Math.random() - 0.5) * 0.8,
            width: text.offsetWidth,
            height: text.offsetHeight
        };
        
        floatingTexts.push(textObj);
    }
}

// Animation for floating texts
function startFloatingAnimation() {
    function animate() {
        const containerWidth = window.innerWidth;
        const containerHeight = window.innerHeight;
        
        floatingTexts.forEach(text => {
            // Update position
            text.x += text.vx;
            text.y += text.vy;
            
            // Bounce off walls
            if (text.x <= -text.width || text.x >= containerWidth) {
                text.vx = -text.vx;
            }
            
            if (text.y <= -text.height || text.y >= containerHeight) {
                text.vy = -text.vy;
            }
            
            // Apply position
            text.element.style.left = text.x + 'px';
            text.element.style.top = text.y + 'px';
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// Month navigation
function previousMonth() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    updateMonthDisplay();
    clearResults();
}

function nextMonth() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    updateMonthDisplay();
    clearResults();
}

function updateMonthDisplay() {
    const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];
    const monthYear = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    document.getElementById('current-month').textContent = monthYear;
    
    // Update input placeholder with days in current month
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    document.getElementById('day-input').placeholder = `Enter day (1-${daysInMonth})`;
    document.getElementById('day-input').max = daysInMonth;
}

// Search for specific day
function searchDay() {
    const dayInput = document.getElementById('day-input').value.trim();
    
    if (!dayInput) {
        showError('Please enter a day number');
        return;
    }
    
    const day = parseInt(dayInput);
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    
    if (day < 1 || day > daysInMonth) {
        showError(`Please enter a day between 1 and ${daysInMonth}`);
        return;
    }
    
    const dateString = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    showSchedule(dateString);
}

// Show schedule for specific date
function showSchedule(dateString) {
    const resultsDiv = document.getElementById('results');
    const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];
    
    const date = new Date(dateString);
    const day = date.getDate();
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    
    let html = `
        <div class="results-header">
            <h2>${month} ${day}, ${year}</h2>
            <button class="close-results" onclick="clearResults()">×</button>
        </div>
    `;
    
    if (scheduleData[dateString]) {
        scheduleData[dateString].forEach(item => {
            const color = groupColors[item.group] || '#4f6df5';
            html += `
                <div class="schedule-item" style="border-left-color: ${color}">
                    <h4 style="color: ${color}">${item.group}</h4>
                    <p><strong>Time:</strong> ${item.time}</p>
                </div>
            `;
        });
    } else {
        html += `
            <div class="no-results">
                No schedule found for ${month} ${day}, ${year}
            </div>
        `;
    }
    
    resultsDiv.innerHTML = html;
    resultsDiv.style.display = 'block';
    
    // Clear input
    document.getElementById('day-input').value = '';
}

// Clear results
function clearResults() {
    document.getElementById('results').style.display = 'none';
    document.getElementById('day-input').value = '';
}

// Show error message
function showError(message) {
    const resultsDiv = document.getElementById('results');
    resultsDiv.innerHTML = `
        <div class="results-header">
            <h2>Error</h2>
            <button class="close-results" onclick="clearResults()">×</button>
        </div>
        <div class="error-message">${message}</div>
    `;
    resultsDiv.style.display = 'block';
}

// Handle window resize
window.addEventListener('resize', function() {
    if (floatingTexts.length > 0) {
        floatingTexts.forEach(text => {
            text.x = Math.min(text.x, window.innerWidth - text.width);
            text.y = Math.min(text.y, window.innerHeight - text.height);
        });
    }
});