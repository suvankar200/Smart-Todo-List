// Enhanced Smart To-Do List Application with AI and Advanced Features
class SmartTodoApp {
    constructor() {
        this.taskManager = null;
        this.isInitialized = false;
        this.settings = storage.loadSettings();
        
        // Enhanced features
        this.particleSystem = null;
        this.visualEffects = null;
        this.taskAI = null;
        this.focusMode = null;
        
        // Bind methods to ensure correct context
        this.updateAnalyticsDisplay = this.updateAnalyticsDisplay.bind(this);
        this.addTask = this.addTask.bind(this);
        this.deleteTaskByText = this.deleteTaskByText.bind(this);
        this.completeTaskByText = this.completeTaskByText.bind(this);
        this.setFilter = this.setFilter.bind(this);
        this.setTheme = this.setTheme.bind(this);
        this.clearCompleted = this.clearCompleted.bind(this);
        this.exportTasks = this.exportTasks.bind(this);
        
        this.initialize();
    }
    
    async initialize() {
        try {
            console.log('🚀 Initializing Enhanced Smart To-Do List App...');
            
            // Show loading
            Utils.showLoading();
            
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    document.addEventListener('DOMContentLoaded', resolve);
                });
            }
            
            // Initialize core components
            await this.initializeCore();
            
            // Initialize enhanced features
            await this.initializeEnhancedFeatures();
            
            // Set up all event listeners
            this.setupEventListeners();
            
            // Load saved state
            this.loadSavedState();
            
            // Update the UI
            this.updateUI();
            
            // Hide loading
            Utils.hideLoading();
            
            this.isInitialized = true;
            console.log('✅ Enhanced Smart To-Do App initialized successfully!');
            
            // Show welcome message for new users
            this.showWelcomeMessage();
            
        } catch (error) {
            console.error('❌ Failed to initialize app:', error);
            Utils.hideLoading();
            this.showError('Failed to initialize application. Please refresh the page.');
        }
    }
    
    async initializeCore() {
        // Initialize task manager first
        this.taskManager = new TaskManager(storage);
        
        // Initialize voice handler
        voice.initialize(this);
        
        // Debug voice functionality
        console.log('🎤 Voice Debug Info:');
        console.log('- Voice supported:', voice.isSupported);
        console.log('- Voice object:', voice);
        console.log('- Voice recognition:', voice.recognition);
        
        // Test microphone permissions
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia({ audio: true })
                .then(() => {
                    console.log('✅ Microphone permission granted');
                })
                .catch((error) => {
                    console.warn('❌ Microphone permission denied:', error);
                });
        }
        
        // Initialize notifications
        notifications.initialize();
        
        // Initialize themes
        themeManager.initialize();
        
        // Initialize analytics
        analytics.initialize();
        
        // Make task manager globally available
        window.taskManager = this.taskManager;
    }
    
    async initializeEnhancedFeatures() {
        try {
            // Initialize particle system
            if (typeof ParticleSystem !== 'undefined') {
                this.particleSystem = new ParticleSystem();
                console.log('✨ Particle system initialized');
            }
            
            // Initialize visual effects
            if (typeof VisualEffects !== 'undefined') {
                this.visualEffects = new VisualEffects();
                console.log('🎨 Visual effects initialized');
            }
            
            // Initialize AI system
            if (typeof TaskAI !== 'undefined') {
                this.taskAI = new TaskAI();
                this.taskAI.initialize(this);
                console.log('🤖 AI system initialized');
                
                // Update suggestions display
                this.updateAISuggestions();
            }
            
            // Initialize focus mode
            if (typeof FocusMode !== 'undefined') {
                this.focusMode = new FocusMode();
                console.log('🎯 Focus mode initialized');
            }
            
        } catch (error) {
            console.warn('Some enhanced features failed to initialize:', error);
        }
    }
    
    setupEventListeners() {
        // Core event listeners
        this.setupCoreEventListeners();
        
        // Enhanced feature event listeners
        this.setupEnhancedEventListeners();
        
        // Keyboard shortcuts
        this.setupKeyboardShortcuts();
        
        // Global event listeners for cross-module communication
        this.setupGlobalEventListeners();
    }
    
    setupCoreEventListeners() {
        // Task input
        const taskInput = document.getElementById('task-input');
        const addButton = document.getElementById('add-task');
        const prioritySelect = document.getElementById('priority-select');
        const categoryInput = document.getElementById('category-input');
        
        if (addButton) addButton.addEventListener('click', this.addTask);
        if (taskInput) {
            taskInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.addTask();
            });
        }
        
        // Voice control
        const voiceButton = document.getElementById('voice-btn');
        if (voiceButton) {
            voiceButton.addEventListener('click', () => voice.toggle());
        }
        
        // Search and filters
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.taskManager.setSearchQuery(e.target.value);
                this.updateTasksDisplay();
            });
        }
        
        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
        
        // Control buttons
        const clearButton = document.getElementById('clear-completed');
        const exportButton = document.getElementById('export-tasks');
        
        if (clearButton) clearButton.addEventListener('click', this.clearCompleted);
        if (exportButton) exportButton.addEventListener('click', this.exportTasks);
        
        // Theme selector
        const themeSelect = document.getElementById('theme-select');
        if (themeSelect) {
            themeSelect.addEventListener('change', (e) => {
                themeManager.setTheme(e.target.value);
            });
        }
        
        // Settings modal
        const settingsToggle = document.getElementById('settings-toggle');
        const closeSettings = document.getElementById('close-settings');
        
        if (settingsToggle) {
            settingsToggle.addEventListener('click', () => {
                document.getElementById('settings-modal').style.display = 'flex';
            });
        }
        
        if (closeSettings) {
            closeSettings.addEventListener('click', () => {
                document.getElementById('settings-modal').style.display = 'none';
            });
        }
    }
    
    setupEnhancedEventListeners() {
        // AI suggestions controls
        const refreshSuggestionsBtn = document.getElementById('refresh-suggestions');
        const toggleAIBtn = document.getElementById('toggle-ai');
        
        if (refreshSuggestionsBtn) {
            refreshSuggestionsBtn.addEventListener('click', () => {
                this.updateAISuggestions();
                this.showSuccess('AI suggestions refreshed!');
            });
        }
        
        if (toggleAIBtn) {
            toggleAIBtn.addEventListener('click', () => {
                if (this.taskAI) {
                    this.taskAI.toggle();
                    const isEnabled = this.taskAI.learningEnabled;
                    toggleAIBtn.innerHTML = `<i class="fas fa-robot"></i> ${isEnabled ? 'Disable' : 'Enable'} AI`;
                    this.showInfo(`AI learning ${isEnabled ? 'enabled' : 'disabled'}`);
                }
            });
        }
    }
    
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Enter: Add task
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                this.addTask();
            }
            
            // Ctrl/Cmd + /: Focus search
            if ((e.ctrlKey || e.metaKey) && e.key === '/') {
                e.preventDefault();
                const searchInput = document.getElementById('search-input');
                if (searchInput) searchInput.focus();
            }
            
            // Ctrl/Cmd + K: Start voice input
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                voice.toggle();
            }
            
            // F: Toggle focus mode
            if (e.key === 'f' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                const activeElement = document.activeElement;
                if (activeElement.tagName !== 'INPUT' && activeElement.tagName !== 'TEXTAREA') {
                    e.preventDefault();
                    if (this.focusMode) this.focusMode.toggle();
                }
            }
            
            // Escape: Close modals
            if (e.key === 'Escape') {
                const settingsModal = document.getElementById('settings-modal');
                if (settingsModal && settingsModal.style.display === 'flex') {
                    settingsModal.style.display = 'none';
                }
            }
        });
    }
    
    setupGlobalEventListeners() {
        // Listen for task events to update UI and trigger effects
        document.addEventListener('taskCreated', (e) => {
            this.updateUI();
            this.updateAISuggestions();
            this.showSuccess('Task added successfully!');
            
            // Trigger visual effects
            setTimeout(() => {
                const element = document.querySelector(`[data-task-id="${e.detail.task.id}"]`);
                if (element && this.visualEffects) {
                    this.visualEffects.taskCreateEffect(element);
                }
            }, 100);
        });
        
        document.addEventListener('taskCompleted', (e) => {
            this.updateUI();
            this.updateAISuggestions();
            this.showSuccess('Task completed! 🎉');
            
            // Trigger celebration effects
            setTimeout(() => {
                const element = document.querySelector(`[data-task-id="${e.detail.task.id}"]`);
                if (element && this.visualEffects) {
                    this.visualEffects.taskCompleteEffect(element);
                }
            }, 100);
        });
        
        document.addEventListener('taskDeleted', (e) => {
            this.updateUI();
            this.updateAISuggestions();
            this.showInfo('Task deleted');
        });
        
        document.addEventListener('tasksCleared', () => {
            this.updateUI();
            this.showInfo('Completed tasks cleared');
        });
    }
    
    loadSavedState() {
        // Load tasks
        this.taskManager.loadTasks();
        
        // Load theme
        const savedTheme = localStorage.getItem('selected-theme') || 'neon';
        const themeSelect = document.getElementById('theme-select');
        if (themeSelect) {
            themeSelect.value = savedTheme;
            themeManager.setTheme(savedTheme);
        }
        
        // Load AI suggestions
        this.updateAISuggestions();
    }
    
    addTask() {
        const taskInput = document.getElementById('task-input');
        const prioritySelect = document.getElementById('priority-select');
        const categoryInput = document.getElementById('category-input');
        
        if (!taskInput) return;
        
        const text = taskInput.value.trim();
        const priority = prioritySelect ? prioritySelect.value : 'medium';
        const category = categoryInput ? categoryInput.value.trim() || 'General' : 'General';
        
        if (!text) {
            this.showError('Please enter a task description');
            return;
        }
        
        const success = this.taskManager.addTask(text, priority, category);
        
        if (success) {
            // Clear inputs
            taskInput.value = '';
            if (categoryInput) categoryInput.value = '';
            if (prioritySelect) prioritySelect.value = 'medium';
            
            // Focus back to input
            taskInput.focus();
        } else {
            this.showError('Failed to add task');
        }
    }
    
    deleteTaskByText(text) {
        const tasks = this.taskManager.getTasks();
        const task = tasks.find(t => t.text.toLowerCase().includes(text.toLowerCase()));
        
        if (task) {
            this.taskManager.deleteTask(task.id);
            return true;
        }
        return false;
    }
    
    completeTaskByText(text) {
        const tasks = this.taskManager.getTasks();
        const task = tasks.find(t => 
            !t.completed && t.text.toLowerCase().includes(text.toLowerCase())
        );
        
        if (task) {
            this.taskManager.toggleTask(task.id);
            return true;
        }
        return false;
    }
    
    setFilter(filter) {
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.taskManager.setFilter(filter);
        this.updateTasksDisplay();
    }
    
    setTheme(themeName) {
        themeManager.setTheme(themeName);
        const themeSelect = document.getElementById('theme-select');
        if (themeSelect) themeSelect.value = themeName;
    }
    
    clearCompleted() {
        const completedCount = this.taskManager.getTasks().filter(t => t.completed).length;
        
        if (completedCount === 0) {
            this.showInfo('No completed tasks to clear');
            return;
        }
        
        if (confirm(`Are you sure you want to clear ${completedCount} completed tasks?`)) {
            this.taskManager.clearCompleted();
        }
    }
    
    exportTasks() {
        const tasks = this.taskManager.getTasks();
        
        if (tasks.length === 0) {
            this.showInfo('No tasks to export');
            return;
        }
        
        const dataStr = JSON.stringify(tasks, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `tasks-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showSuccess('Tasks exported successfully!');
    }
    
    // UI Update Methods
    updateUI() {
        this.updateTasksDisplay();
        this.updateAnalyticsDisplay();
        this.updateStatsDisplay();
    }
    
    updateTasksDisplay() {
        const container = document.getElementById('tasks-container');
        const emptyState = document.getElementById('empty-state');
        
        if (!container) return;
        
        const filteredTasks = this.taskManager.getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            container.innerHTML = '';
            if (emptyState) emptyState.style.display = 'block';
            return;
        }
        
        if (emptyState) emptyState.style.display = 'none';
        
        // Clear container
        container.innerHTML = '';
        
        // Add tasks
        filteredTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            container.appendChild(taskElement);
        });
    }
    
    createTaskElement(task) {
        const element = document.createElement('div');
        element.className = `task-item priority-${task.priority} ${task.completed ? 'completed' : ''}`;
        element.dataset.taskId = task.id;
        
        element.innerHTML = `
            <div class="task-content">
                <div class="task-checkbox">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} 
                           onchange="app.toggleTask('${task.id}')">
                </div>
                <div class="task-details">
                    <div class="task-text">${Utils.escapeHtml(task.text)}</div>
                    <div class="task-meta">
                        <span class="task-category">${Utils.escapeHtml(task.category || 'General')}</span>
                        <span class="task-date">${new Date(task.created).toLocaleDateString()}</span>
                        ${task.completed ? `<span class="completion-time">Completed: ${new Date(task.completedAt).toLocaleDateString()}</span>` : ''}
                    </div>
                </div>
                <div class="task-badges">
                    <span class="priority-badge ${task.priority}">${task.priority}</span>
                    ${task.category ? `<span class="category-badge">${Utils.escapeHtml(task.category)}</span>` : ''}
                </div>
                <div class="task-actions">
                    <button class="task-btn edit-btn" onclick="app.editTask('${task.id}')" 
                            title="Edit Task" aria-label="Edit Task">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="task-btn delete-btn" onclick="app.deleteTask('${task.id}')" 
                            title="Delete Task" aria-label="Delete Task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        
        return element;
    }
    
    updateAnalyticsDisplay() {
        const stats = analytics.calculateStats(this.taskManager.getTasks());
        
        // Update analytics elements
        const elements = {
            'total-tasks': stats.totalTasks,
            'completed-tasks': stats.completedTasks,
            'completion-rate': `${stats.completionRate}%`,
            'streak': stats.currentStreak,
            'avg-completion-time': stats.averageCompletionTime,
            'most-productive-day': stats.mostProductiveDay,
            'tasks-this-week': stats.tasksThisWeek,
            'tasks-today': stats.tasksToday
        };
        
        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }
    
    updateStatsDisplay() {
        // Update additional stats that might be displayed elsewhere
        const tasks = this.taskManager.getTasks();
        const stats = analytics.calculateStats(tasks);
        
        // Update any additional stat displays
        document.querySelectorAll('[data-stat]').forEach(element => {
            const statType = element.dataset.stat;
            if (stats[statType] !== undefined) {
                element.textContent = stats[statType];
            }
        });
    }
    
    // AI Features
    updateAISuggestions() {
        if (!this.taskAI) {
            console.warn('TaskAI not initialized');
            return;
        }
        
        console.log('🤖 Updating AI suggestions...');
        const suggestions = this.taskAI.getSuggestions();
        console.log('🤖 Generated suggestions:', suggestions);
        this.displayAISuggestions(suggestions);
    }
    
    displayAISuggestions(suggestions) {
        const suggestionsList = document.getElementById('suggestions-list');
        const suggestionsEmpty = document.getElementById('suggestions-empty');
        
        console.log('🤖 Displaying suggestions:', suggestions);
        console.log('🤖 Suggestions list element:', suggestionsList);
        console.log('🤖 Suggestions empty element:', suggestionsEmpty);
        
        if (!suggestionsList || !suggestionsEmpty) {
            console.warn('🤖 AI suggestions elements not found in DOM');
            return;
        }
        
        if (suggestions.length === 0) {
            console.log('🤖 No suggestions to display, showing empty state');
            suggestionsEmpty.style.display = 'block';
            suggestionsList.style.display = 'none';
            return;
        }
        
        console.log('🤖 Displaying', suggestions.length, 'suggestions');
        suggestionsEmpty.style.display = 'none';
        suggestionsList.style.display = 'grid';
        suggestionsList.innerHTML = '';
        
        suggestions.forEach((suggestion, index) => {
            console.log('🤖 Creating suggestion element for:', suggestion.text);
            const element = this.createSuggestionElement(suggestion);
            suggestionsList.appendChild(element);
        });
    }
    
    createSuggestionElement(suggestion) {
        const element = document.createElement('div');
        element.className = 'suggestion-item';
        element.innerHTML = `
            <div class="suggestion-text">${Utils.escapeHtml(suggestion.text)}</div>
            <div class="suggestion-meta">
                <span class="suggestion-reason">${Utils.escapeHtml(suggestion.reason)}</span>
                <span class="suggestion-confidence">${Math.round(suggestion.confidence * 100)}%</span>
            </div>
            <div class="suggestion-actions">
                <button class="suggestion-btn add">Add Task</button>
                <button class="suggestion-btn dismiss">Dismiss</button>
            </div>
        `;
        
        const addBtn = element.querySelector('.add');
        const dismissBtn = element.querySelector('.dismiss');
        
        addBtn.addEventListener('click', () => {
            this.taskAI.addSuggestionToTasks(suggestion);
            element.remove();
            this.showSuccess('Task added from AI suggestion!');
        });
        
        dismissBtn.addEventListener('click', () => {
            this.taskAI.dismissSuggestion(suggestion);
            element.remove();
        });
        
        return element;
    }
    
    // Task interaction methods
    toggleTask(taskId) {
        this.taskManager.toggleTask(taskId);
    }
    
    editTask(taskId) {
        const task = this.taskManager.getTask(taskId);
        if (!task) return;
        
        const newText = prompt('Edit task:', task.text);
        if (newText && newText.trim() && newText.trim() !== task.text) {
            this.taskManager.updateTask(taskId, { text: newText.trim() });
            this.updateTasksDisplay();
            this.showSuccess('Task updated successfully!');
        }
    }
    
    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.taskManager.deleteTask(taskId);
        }
    }
    
    // Utility methods
    showSuccess(message) {
        this.showToast(message, 'success');
    }
    
    showError(message) {
        this.showToast(message, 'error');
    }
    
    showInfo(message) {
        this.showToast(message, 'info');
    }
    
    showToast(message, type = 'info') {
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        const colors = {
            success: '#4ade80',
            error: '#f87171',
            info: '#60a5fa'
        };
        
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--card-bg);
            color: var(--text-color);
            padding: 1rem 1.5rem;
            border-radius: 10px;
            border-left: 4px solid ${colors[type] || colors.info};
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            opacity: 0;
            transform: translateX(100px);
            transition: all 0.3s ease;
            max-width: 300px;
        `;
        
        document.body.appendChild(toast);
        
        // Animate in
        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(0)';
        });
        
        // Remove after delay
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100px)';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
    
    showWelcomeMessage() {
        const isFirstVisit = !localStorage.getItem('hasVisited');
        if (isFirstVisit) {
            localStorage.setItem('hasVisited', 'true');
            
            setTimeout(() => {
                this.showInfo('Welcome to Enhanced Smart Todo! Try voice commands (Ctrl+K) or enjoy the AI suggestions! 🚀');
            }, 1000);
        }
    }
    
    // Cleanup method
    destroy() {
        if (this.particleSystem) this.particleSystem.destroy();
        if (this.visualEffects) this.visualEffects.destroy();
        if (this.focusMode) this.focusMode.destroy();
    }
}

// Create global app instance
let app;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        app = new SmartTodoApp();
        window.app = app; // Make globally available
    });
} else {
    app = new SmartTodoApp();
    window.app = app; // Make globally available
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SmartTodoApp;
}