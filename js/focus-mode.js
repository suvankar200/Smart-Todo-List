// Focus Mode with Pomodoro Timer and Ambient Sounds
class FocusMode {
    constructor() {
        this.isActive = false;
        this.isPaused = false;
        this.currentSession = null;
        this.timerInterval = null;
        this.audioContext = null;
        this.currentAmbientSound = null;
        
        this.settings = {
            workDuration: 25 * 60, // 25 minutes
            shortBreak: 5 * 60,    // 5 minutes
            longBreak: 15 * 60,    // 15 minutes
            sessionsUntilLongBreak: 4,
            autoStartBreaks: true,
            autoStartWork: false,
            ambientVolume: 0.3,
            notifications: true,
            dimScreen: true
        };
        
        this.stats = {
            totalSessions: 0,
            totalFocusTime: 0,
            todaySessions: 0,
            streak: 0,
            lastSessionDate: null
        };
        
        this.ambientSounds = {
            none: { name: 'None', generator: null },
            rain: { name: 'Rain', generator: this.generateRainSound.bind(this) },
            ocean: { name: 'Ocean Waves', generator: this.generateOceanSound.bind(this) },
            forest: { name: 'Forest', generator: this.generateForestSound.bind(this) },
            cafe: { name: 'Coffee Shop', generator: this.generateCafeSound.bind(this) },
            white: { name: 'White Noise', generator: this.generateWhiteNoise.bind(this) },
            pink: { name: 'Pink Noise', generator: this.generatePinkNoise.bind(this) }
        };
        
        this.loadSettings();
        this.loadStats();
        this.initAudioContext();
        this.createFocusUI();
        this.bindEvents();
    }
    
    loadSettings() {
        const saved = localStorage.getItem('focusMode-settings');
        if (saved) {
            try {
                this.settings = { ...this.settings, ...JSON.parse(saved) };
            } catch (e) {
                console.warn('Failed to load focus settings:', e);
            }
        }
    }
    
    saveSettings() {
        localStorage.setItem('focusMode-settings', JSON.stringify(this.settings));
    }
    
    loadStats() {
        const saved = localStorage.getItem('focusMode-stats');
        if (saved) {
            try {
                this.stats = { ...this.stats, ...JSON.parse(saved) };
            } catch (e) {
                console.warn('Failed to load focus stats:', e);
            }
        }
    }
    
    saveStats() {
        localStorage.setItem('focusMode-stats', JSON.stringify(this.stats));
    }
    
    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported:', e);
        }
    }
    
    createFocusUI() {
        // Create focus mode overlay
        const focusOverlay = document.createElement('div');
        focusOverlay.id = 'focus-overlay';
        focusOverlay.className = 'focus-overlay hidden';
        focusOverlay.innerHTML = `
            <div class="focus-container">
                <div class="focus-header">
                    <h2 class="focus-title">Focus Mode</h2>
                    <button class="focus-close" title="Exit Focus Mode">×</button>
                </div>
                
                <div class="focus-content">
                    <div class="timer-section">
                        <div class="timer-display">
                            <div class="timer-circle">
                                <svg viewBox="0 0 100 100" class="timer-svg">
                                    <circle cx="50" cy="50" r="45" class="timer-bg"></circle>
                                    <circle cx="50" cy="50" r="45" class="timer-progress"></circle>
                                </svg>
                                <div class="timer-time">25:00</div>
                                <div class="timer-session">Work Session</div>
                            </div>
                        </div>
                        
                        <div class="timer-controls">
                            <button class="timer-btn start-btn">Start</button>
                            <button class="timer-btn pause-btn hidden">Pause</button>
                            <button class="timer-btn reset-btn">Reset</button>
                            <button class="timer-btn skip-btn">Skip</button>
                        </div>
                    </div>
                    
                    <div class="focus-task-section">
                        <h3>Current Task</h3>
                        <div class="focus-task-display">
                            <span class="focus-task-text">Select a task to focus on</span>
                            <button class="select-task-btn">Select Task</button>
                        </div>
                    </div>
                    
                    <div class="ambient-section">
                        <h3>Ambient Sounds</h3>
                        <div class="ambient-controls">
                            <select class="ambient-select">
                                <option value="none">None</option>
                                <option value="rain">Rain</option>
                                <option value="ocean">Ocean Waves</option>
                                <option value="forest">Forest</option>
                                <option value="cafe">Coffee Shop</option>
                                <option value="white">White Noise</option>
                                <option value="pink">Pink Noise</option>
                            </select>
                            <input type="range" class="ambient-volume" min="0" max="100" value="30">
                            <span class="volume-display">30%</span>
                        </div>
                    </div>
                    
                    <div class="stats-section">
                        <h3>Session Stats</h3>
                        <div class="stats-grid">
                            <div class="stat-item">
                                <span class="stat-value" data-stat="todaySessions">0</span>
                                <span class="stat-label">Today</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-value" data-stat="totalSessions">0</span>
                                <span class="stat-label">Total</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-value" data-stat="streak">0</span>
                                <span class="stat-label">Streak</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-value" data-stat="totalTime">0h</span>
                                <span class="stat-label">Focus Time</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="focus-settings">
                    <h3>Settings</h3>
                    <div class="settings-grid">
                        <label>
                            Work Duration:
                            <select class="setting-work-duration">
                                <option value="1500">25 min</option>
                                <option value="3000">50 min</option>
                                <option value="2700">45 min</option>
                            </select>
                        </label>
                        <label>
                            Short Break:
                            <select class="setting-short-break">
                                <option value="300">5 min</option>
                                <option value="600">10 min</option>
                                <option value="900">15 min</option>
                            </select>
                        </label>
                        <label>
                            <input type="checkbox" class="setting-auto-breaks" checked>
                            Auto-start breaks
                        </label>
                        <label>
                            <input type="checkbox" class="setting-notifications" checked>
                            Notifications
                        </label>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(focusOverlay);
        
        // Add CSS styles
        this.injectFocusStyles();
        
        // Create focus mode button in main UI
        this.addFocusButton();
    }
    
    injectFocusStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .focus-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.95);
                backdrop-filter: blur(10px);
                z-index: 10000;
                display: flex;
                justify-content: center;
                align-items: center;
                transition: all 0.3s ease;
            }
            
            .focus-overlay.hidden {
                opacity: 0;
                visibility: hidden;
            }
            
            .focus-container {
                background: var(--card-bg);
                border: 2px solid var(--primary-color);
                border-radius: 20px;
                padding: 2rem;
                max-width: 600px;
                width: 90%;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 0 50px var(--primary-color);
            }
            
            .focus-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 2rem;
                border-bottom: 1px solid var(--primary-color);
                padding-bottom: 1rem;
            }
            
            .focus-title {
                margin: 0;
                color: var(--primary-color);
                text-shadow: 0 0 10px var(--primary-color);
            }
            
            .focus-close {
                background: none;
                border: 2px solid var(--primary-color);
                color: var(--primary-color);
                font-size: 1.5rem;
                width: 40px;
                height: 40px;
                border-radius: 50%;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            
            .focus-close:hover {
                background: var(--primary-color);
                color: var(--bg-color);
            }
            
            .timer-section {
                text-align: center;
                margin-bottom: 2rem;
            }
            
            .timer-display {
                margin-bottom: 1.5rem;
            }
            
            .timer-circle {
                position: relative;
                width: 200px;
                height: 200px;
                margin: 0 auto;
            }
            
            .timer-svg {
                width: 100%;
                height: 100%;
                transform: rotate(-90deg);
            }
            
            .timer-bg {
                fill: none;
                stroke: rgba(255, 255, 255, 0.1);
                stroke-width: 3;
            }
            
            .timer-progress {
                fill: none;
                stroke: var(--primary-color);
                stroke-width: 3;
                stroke-linecap: round;
                stroke-dasharray: 283;
                stroke-dashoffset: 283;
                filter: drop-shadow(0 0 10px var(--primary-color));
                transition: stroke-dashoffset 1s ease;
            }
            
            .timer-time {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -60%);
                font-size: 2rem;
                font-weight: bold;
                color: var(--primary-color);
                text-shadow: 0 0 10px var(--primary-color);
            }
            
            .timer-session {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, 20%);
                font-size: 0.9rem;
                color: var(--text-color);
                opacity: 0.8;
            }
            
            .timer-controls {
                display: flex;
                gap: 1rem;
                justify-content: center;
                flex-wrap: wrap;
            }
            
            .timer-btn {
                padding: 0.8rem 1.5rem;
                border: 2px solid var(--primary-color);
                background: transparent;
                color: var(--primary-color);
                border-radius: 25px;
                cursor: pointer;
                transition: all 0.3s ease;
                font-weight: bold;
            }
            
            .timer-btn:hover {
                background: var(--primary-color);
                color: var(--bg-color);
                box-shadow: 0 0 20px var(--primary-color);
            }
            
            .focus-task-section,
            .ambient-section,
            .stats-section,
            .focus-settings {
                margin-bottom: 2rem;
                padding: 1rem;
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 10px;
                background: rgba(255, 255, 255, 0.05);
            }
            
            .focus-task-display {
                display: flex;
                align-items: center;
                gap: 1rem;
                padding: 1rem;
                background: rgba(255, 255, 255, 0.05);
                border-radius: 10px;
            }
            
            .focus-task-text {
                flex: 1;
                color: var(--text-color);
            }
            
            .select-task-btn {
                padding: 0.5rem 1rem;
                border: 1px solid var(--primary-color);
                background: transparent;
                color: var(--primary-color);
                border-radius: 5px;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            
            .ambient-controls {
                display: flex;
                align-items: center;
                gap: 1rem;
                flex-wrap: wrap;
            }
            
            .ambient-select,
            .setting-work-duration,
            .setting-short-break {
                padding: 0.5rem;
                border: 1px solid var(--primary-color);
                background: var(--card-bg);
                color: var(--text-color);
                border-radius: 5px;
            }
            
            .ambient-volume {
                flex: 1;
                min-width: 100px;
            }
            
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
                gap: 1rem;
            }
            
            .stat-item {
                text-align: center;
                padding: 1rem;
                background: rgba(255, 255, 255, 0.05);
                border-radius: 10px;
                border: 1px solid var(--primary-color);
            }
            
            .stat-value {
                display: block;
                font-size: 1.5rem;
                font-weight: bold;
                color: var(--primary-color);
                text-shadow: 0 0 10px var(--primary-color);
            }
            
            .stat-label {
                font-size: 0.8rem;
                opacity: 0.8;
            }
            
            .settings-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 1rem;
            }
            
            .settings-grid label {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                font-size: 0.9rem;
            }
            
            .focus-button {
                position: fixed;
                bottom: 20px;
                right: 80px;
                width: 60px;
                height: 60px;
                border-radius: 50%;
                background: var(--primary-color);
                border: none;
                color: var(--bg-color);
                font-size: 1.5rem;
                cursor: pointer;
                box-shadow: 0 4px 20px rgba(0, 255, 255, 0.3);
                transition: all 0.3s ease;
                z-index: 1000;
            }
            
            .focus-button:hover {
                transform: scale(1.1);
                box-shadow: 0 6px 30px rgba(0, 255, 255, 0.5);
            }
            
            .focus-active {
                filter: blur(3px);
                pointer-events: none;
            }
            
            .hidden {
                display: none !important;
            }
        `;
        document.head.appendChild(style);
    }
    
    addFocusButton() {
        const focusBtn = document.createElement('button');
        focusBtn.className = 'focus-button';
        focusBtn.innerHTML = '🎯';
        focusBtn.title = 'Focus Mode';
        focusBtn.addEventListener('click', () => this.toggle());
        document.body.appendChild(focusBtn);
    }
    
    bindEvents() {
        const overlay = document.getElementById('focus-overlay');
        
        // Close button
        overlay.querySelector('.focus-close').addEventListener('click', () => this.deactivate());
        
        // Timer controls
        overlay.querySelector('.start-btn').addEventListener('click', () => this.startTimer());
        overlay.querySelector('.pause-btn').addEventListener('click', () => this.pauseTimer());
        overlay.querySelector('.reset-btn').addEventListener('click', () => this.resetTimer());
        overlay.querySelector('.skip-btn').addEventListener('click', () => this.skipSession());
        
        // Task selection
        overlay.querySelector('.select-task-btn').addEventListener('click', () => this.showTaskSelector());
        
        // Ambient sound controls
        const ambientSelect = overlay.querySelector('.ambient-select');
        const volumeSlider = overlay.querySelector('.ambient-volume');
        
        ambientSelect.addEventListener('change', (e) => this.changeAmbientSound(e.target.value));
        volumeSlider.addEventListener('input', (e) => this.setAmbientVolume(e.target.value / 100));
        
        // Settings
        overlay.querySelector('.setting-work-duration').addEventListener('change', (e) => {
            this.settings.workDuration = parseInt(e.target.value);
            this.saveSettings();
        });
        
        overlay.querySelector('.setting-short-break').addEventListener('change', (e) => {
            this.settings.shortBreak = parseInt(e.target.value);
            this.saveSettings();
        });
        
        overlay.querySelector('.setting-auto-breaks').addEventListener('change', (e) => {
            this.settings.autoStartBreaks = e.target.checked;
            this.saveSettings();
        });
        
        overlay.querySelector('.setting-notifications').addEventListener('change', (e) => {
            this.settings.notifications = e.target.checked;
            this.saveSettings();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (this.isActive && e.key === 'Escape') {
                this.deactivate();
            }
        });
    }
    
    toggle() {
        if (this.isActive) {
            this.deactivate();
        } else {
            this.activate();
        }
    }
    
    activate() {
        this.isActive = true;
        const overlay = document.getElementById('focus-overlay');
        overlay.classList.remove('hidden');
        
        // Dim main content
        if (this.settings.dimScreen) {
            document.querySelector('.container').classList.add('focus-active');
        }
        
        // Update UI
        this.updateDisplay();
        this.updateStats();
        
        // Start background sounds if selected
        const currentSound = overlay.querySelector('.ambient-select').value;
        if (currentSound !== 'none') {
            this.changeAmbientSound(currentSound);
        }
    }
    
    deactivate() {
        this.isActive = false;
        const overlay = document.getElementById('focus-overlay');
        overlay.classList.add('hidden');
        
        // Remove dim effect
        document.querySelector('.container').classList.remove('focus-active');
        
        // Stop timer and sounds
        this.stopTimer();
        this.stopAmbientSound();
    }
    
    startTimer() {
        if (!this.currentSession) {
            this.currentSession = {
                type: 'work',
                duration: this.settings.workDuration,
                remaining: this.settings.workDuration,
                sessionCount: this.stats.todaySessions % this.settings.sessionsUntilLongBreak
            };
        }
        
        this.isPaused = false;
        
        // Update UI
        const startBtn = document.querySelector('.start-btn');
        const pauseBtn = document.querySelector('.pause-btn');
        startBtn.classList.add('hidden');
        pauseBtn.classList.remove('hidden');
        
        // Start countdown
        this.timerInterval = setInterval(() => {
            this.updateTimer();
        }, 1000);
        
        this.updateDisplay();
    }
    
    pauseTimer() {
        this.isPaused = true;
        clearInterval(this.timerInterval);
        
        // Update UI
        const startBtn = document.querySelector('.start-btn');
        const pauseBtn = document.querySelector('.pause-btn');
        startBtn.classList.remove('hidden');
        pauseBtn.classList.add('hidden');
    }
    
    stopTimer() {
        clearInterval(this.timerInterval);
        this.isPaused = false;
        
        // Update UI
        const startBtn = document.querySelector('.start-btn');
        const pauseBtn = document.querySelector('.pause-btn');
        startBtn.classList.remove('hidden');
        pauseBtn.classList.add('hidden');
    }
    
    resetTimer() {
        this.stopTimer();
        this.currentSession = null;
        this.updateDisplay();
    }
    
    skipSession() {
        if (this.currentSession) {
            this.completeSession();
        }
    }
    
    updateTimer() {
        if (!this.currentSession || this.isPaused) return;
        
        this.currentSession.remaining--;
        
        if (this.currentSession.remaining <= 0) {
            this.completeSession();
        } else {
            this.updateDisplay();
        }
    }
    
    completeSession() {
        const wasWork = this.currentSession.type === 'work';
        
        // Update stats
        if (wasWork) {
            this.stats.totalSessions++;
            this.stats.todaySessions++;
            this.stats.totalFocusTime += this.settings.workDuration;
            this.updateStreak();
        }
        
        this.saveStats();
        
        // Show notification
        if (this.settings.notifications) {
            this.showNotification(wasWork ? 'Work session complete!' : 'Break time over!');
        }
        
        // Start next session
        this.startNextSession();
        
        // Update displays
        this.updateDisplay();
        this.updateStats();
    }
    
    startNextSession() {
        const wasWork = this.currentSession.type === 'work';
        
        if (wasWork) {
            // Start break
            const isLongBreak = (this.stats.todaySessions % this.settings.sessionsUntilLongBreak) === 0;
            const breakDuration = isLongBreak ? this.settings.longBreak : this.settings.shortBreak;
            
            this.currentSession = {
                type: isLongBreak ? 'longBreak' : 'shortBreak',
                duration: breakDuration,
                remaining: breakDuration
            };
            
            if (this.settings.autoStartBreaks) {
                this.startTimer();
            } else {
                this.stopTimer();
            }
        } else {
            // Start work session
            this.currentSession = {
                type: 'work',
                duration: this.settings.workDuration,
                remaining: this.settings.workDuration
            };
            
            if (this.settings.autoStartWork) {
                this.startTimer();
            } else {
                this.stopTimer();
            }
        }
    }
    
    updateDisplay() {
        const timeDisplay = document.querySelector('.timer-time');
        const sessionDisplay = document.querySelector('.timer-session');
        const progressCircle = document.querySelector('.timer-progress');
        
        if (!this.currentSession) {
            timeDisplay.textContent = this.formatTime(this.settings.workDuration);
            sessionDisplay.textContent = 'Work Session';
            progressCircle.style.strokeDashoffset = 283;
            return;
        }
        
        // Update time
        timeDisplay.textContent = this.formatTime(this.currentSession.remaining);
        
        // Update session type
        const sessionTypes = {
            work: 'Work Session',
            shortBreak: 'Short Break',
            longBreak: 'Long Break'
        };
        sessionDisplay.textContent = sessionTypes[this.currentSession.type];
        
        // Update progress circle
        const progress = (this.currentSession.duration - this.currentSession.remaining) / this.currentSession.duration;
        const offset = 283 - (progress * 283);
        progressCircle.style.strokeDashoffset = offset;
        
        // Change color based on session type
        const colors = {
            work: 'var(--primary-color)',
            shortBreak: '#4ade80',
            longBreak: '#f59e0b'
        };
        progressCircle.style.stroke = colors[this.currentSession.type];
    }
    
    updateStats() {
        document.querySelector('[data-stat="todaySessions"]').textContent = this.stats.todaySessions;
        document.querySelector('[data-stat="totalSessions"]').textContent = this.stats.totalSessions;
        document.querySelector('[data-stat="streak"]').textContent = this.stats.streak;
        document.querySelector('[data-stat="totalTime"]').textContent = 
            Math.floor(this.stats.totalFocusTime / 3600) + 'h';
    }
    
    updateStreak() {
        const today = new Date().toDateString();
        const lastDate = this.stats.lastSessionDate;
        
        if (lastDate === today) {
            // Same day, streak continues
            return;
        }
        
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastDate === yesterday.toDateString()) {
            // Consecutive day
            this.stats.streak++;
        } else if (lastDate !== today) {
            // Streak broken
            this.stats.streak = 1;
        }
        
        this.stats.lastSessionDate = today;
    }
    
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    showNotification(message) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Focus Mode', {
                body: message,
                icon: '/favicon.ico'
            });
        }
    }
    
    showTaskSelector() {
        // Create task selector modal
        const modal = document.createElement('div');
        modal.className = 'task-selector-modal';
        modal.innerHTML = `
            <div class="task-selector-content">
                <h3>Select a task to focus on</h3>
                <div class="task-list">
                    <!-- Tasks will be populated here -->
                </div>
                <button class="close-selector">Cancel</button>
            </div>
        `;
        
        // Populate with current tasks
        const taskList = modal.querySelector('.task-list');
        if (window.taskManager) {
            const tasks = window.taskManager.getTasks().filter(task => !task.completed);
            tasks.forEach(task => {
                const taskItem = document.createElement('div');
                taskItem.className = 'task-selector-item';
                taskItem.textContent = task.text;
                taskItem.addEventListener('click', () => {
                    this.selectTask(task);
                    document.body.removeChild(modal);
                });
                taskList.appendChild(taskItem);
            });
        }
        
        modal.querySelector('.close-selector').addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        document.body.appendChild(modal);
    }
    
    selectTask(task) {
        const display = document.querySelector('.focus-task-text');
        display.textContent = task.text;
        display.dataset.taskId = task.id;
    }
    
    // Ambient Sound Generation
    changeAmbientSound(soundType) {
        this.stopAmbientSound();
        
        if (soundType !== 'none' && this.audioContext) {
            const generator = this.ambientSounds[soundType]?.generator;
            if (generator) {
                this.currentAmbientSound = generator();
            }
        }
    }
    
    setAmbientVolume(volume) {
        this.settings.ambientVolume = volume;
        document.querySelector('.volume-display').textContent = Math.round(volume * 100) + '%';
        
        if (this.currentAmbientSound && this.currentAmbientSound.gainNode) {
            this.currentAmbientSound.gainNode.gain.value = volume;
        }
        
        this.saveSettings();
    }
    
    generateRainSound() {
        const bufferSize = this.audioContext.sampleRate * 2;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = (Math.random() * 2 - 1) * 0.1;
        }
        
        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        
        source.buffer = buffer;
        source.loop = true;
        filter.type = 'lowpass';
        filter.frequency.value = 800;
        gainNode.gain.value = this.settings.ambientVolume;
        
        source.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        source.start();
        
        return { source, gainNode, filter };
    }
    
    generateOceanSound() {
        // Simplified ocean wave generation
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        
        oscillator.type = 'sawtooth';
        oscillator.frequency.value = 0.5;
        filter.type = 'lowpass';
        filter.frequency.value = 400;
        gainNode.gain.value = this.settings.ambientVolume * 0.3;
        
        oscillator.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.start();
        
        return { source: oscillator, gainNode, filter };
    }
    
    generateWhiteNoise() {
        const bufferSize = this.audioContext.sampleRate * 2;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        
        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        
        source.buffer = buffer;
        source.loop = true;
        gainNode.gain.value = this.settings.ambientVolume * 0.2;
        
        source.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        source.start();
        
        return { source, gainNode };
    }
    
    generatePinkNoise() {
        // Simplified pink noise generation
        const bufferSize = this.audioContext.sampleRate * 2;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = buffer.getChannelData(0);
        
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
            b6 = white * 0.115926;
        }
        
        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        
        source.buffer = buffer;
        source.loop = true;
        gainNode.gain.value = this.settings.ambientVolume * 0.2;
        
        source.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        source.start();
        
        return { source, gainNode };
    }
    
    generateForestSound() {
        // Combination of bird chirps and leaves rustling
        return this.generateWhiteNoise(); // Simplified for now
    }
    
    generateCafeSound() {
        // Combination of chatter and ambient noise
        return this.generatePinkNoise(); // Simplified for now
    }
    
    stopAmbientSound() {
        if (this.currentAmbientSound && this.currentAmbientSound.source) {
            this.currentAmbientSound.source.stop();
            this.currentAmbientSound = null;
        }
    }
}

// Initialize focus mode
let focusMode = null;

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FocusMode };
}