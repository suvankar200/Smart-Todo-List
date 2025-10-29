// Smart To-Do List Application
class SmartTodoApp {
    constructor() {
        this.taskManager = null;
        this.isInitialized = false;
        this.settings = storage.loadSettings();
        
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
            console.log('🚀 Initializing Smart To-Do List App...');
            
            // Show loading
            Utils.showLoading();
            
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    document.addEventListener('DOMContentLoaded', resolve);
                });
            }
            
            // Initialize core components
            this.initializeTaskManager();
            this.initializeSettings();
            this.initializeEventListeners();
            this.loadDraftTask();
            this.checkForUpdates();
            
            // Hide loading
            Utils.hideLoading();
            
            this.isInitialized = true;
            console.log('✅ Smart To-Do List App initialized successfully');
            
            // Show welcome message for new users
            this.showWelcomeMessage();
            
            // Setup periodic saves
            this.setupAutoSave();
            
            // Initialize daily summary
            this.setupDailySummary();
            
        } catch (error) {
            console.error('❌ Failed to initialize app:', error);
            Utils.hideLoading();
            Utils.showToast('❌ Failed to initialize application', 'error');
        }
    }
    
    initializeTaskManager() {
        this.taskManager = new TaskManager();
        
        // Make taskManager methods available globally for voice commands
        this.tasks = this.taskManager.tasks;
        
        // Initial render
        this.taskManager.render();
        this.updateAnalyticsDisplay();
    }
    
    initializeSettings() {
        // Apply saved settings
        this.applySettings();
        
        // Setup settings modal
        this.setupSettingsModal();
    }
    
    initializeEventListeners() {
        // Settings toggle
        const settingsToggle = document.getElementById('settings-toggle');
        if (settingsToggle) {
            settingsToggle.addEventListener('click', () => {
                this.toggleSettingsModal();
            });
        }
        
        // Global keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleGlobalShortcuts(e);
        });
        
        // Window events
        window.addEventListener('beforeunload', () => {
            this.cleanup();
        });
        
        window.addEventListener('online', () => {
            Utils.showToast('🌐 Back online!', 'success');
        });
        
        window.addEventListener('offline', () => {
            Utils.showToast('📱 Working offline', 'info');
        });
        
        // Visibility change (tab focus)
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.onAppFocus();
            }
        });
        
        // File drop for import
        this.setupFileDropZone();
    }
    
    setupSettingsModal() {
        const modal = document.getElementById('settings-modal');
        const closeBtn = document.getElementById('close-settings');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeSettingsModal();
            });
        }
        
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeSettingsModal();
                }
            });
        }
        
        // Settings controls
        const controls = {
            'notifications-enabled': 'notifications',
            'sound-effects': 'soundEffects',
            'motivational-quotes': 'motivationalQuotes',
            'auto-save': 'autoSave'
        };
        
        Object.entries(controls).forEach(([id, setting]) => {
            const element = document.getElementById(id);
            if (element) {
                element.checked = this.settings[setting];
                element.addEventListener('change', (e) => {
                    this.updateSetting(setting, e.target.checked);
                });
            }
        });
        
        // Reminder time
        const reminderTime = document.getElementById('reminder-time');
        if (reminderTime) {
            reminderTime.value = this.settings.reminderTime;
            reminderTime.addEventListener('change', (e) => {
                this.updateSetting('reminderTime', parseInt(e.target.value));
            });
        }
    }
    
    toggleSettingsModal() {
        const modal = document.getElementById('settings-modal');
        if (modal) {
            modal.classList.toggle('show');
        }
    }
    
    closeSettingsModal() {
        const modal = document.getElementById('settings-modal');
        if (modal) {
            modal.classList.remove('show');
        }
    }
    
    updateSetting(key, value) {
        this.settings[key] = value;
        storage.saveSettings(this.settings);
        
        // Update notifications settings
        if (['notifications', 'soundEffects', 'motivationalQuotes', 'reminderTime'].includes(key)) {
            notifications.updateSettings(this.settings);
        }
        
        Utils.showToast(`⚙️ ${key} updated`, 'info');
    }
    
    applySettings() {
        // Apply theme
        if (themeManager) {
            themeManager.setTheme(this.settings.theme || 'neon');
        }
        
        // Update notifications settings
        if (notifications) {
            notifications.updateSettings(this.settings);
        }
    }
    
    loadDraftTask() {
        const draft = this.taskManager.loadDraft();
        const taskInput = document.getElementById('task-input');
        if (draft && taskInput) {
            taskInput.value = draft;
            taskInput.classList.add('has-draft');
        }
    }
    
    setupFileDropZone() {
        const dropZone = document.body;
        
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
        });
        
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            const files = Array.from(e.dataTransfer.files);
            const jsonFile = files.find(file => file.type === 'application/json' || file.name.endsWith('.json'));
            
            if (jsonFile) {
                this.taskManager.importTasks(jsonFile);
            }
        });
    }
    
    setupAutoSave() {
        // Save every 30 seconds if there are unsaved changes
        setInterval(() => {
            if (this.settings.autoSave && this.taskManager) {
                this.taskManager.saveTasks();
            }
        }, 30000);
    }
    
    setupDailySummary() {
        // Show daily summary on first visit of the day
        const lastSummary = storage.get('last_daily_summary');
        const today = new Date().toDateString();
        
        if (lastSummary !== today) {
            setTimeout(() => {
                notifications.showDailySummary(this.taskManager.tasks);
                storage.set('last_daily_summary', today);
            }, 5000);
        }
    }
    
    onAppFocus() {
        // Refresh due dates and overdue tasks
        if (this.taskManager) {
            this.taskManager.render();
        }
        
        // Check for streak updates
        const streak = analytics.analytics.productivityStreak;
        if (streak > 1) {
            const lastStreakNotification = storage.get('last_streak_notification');
            const today = new Date().toDateString();
            
            if (lastStreakNotification !== today) {
                setTimeout(() => {
                    notifications.showStreakNotification(streak);
                    storage.set('last_streak_notification', today);
                }, 2000);
            }
        }
    }
    
    handleGlobalShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case ',': // Settings
                    e.preventDefault();
                    this.toggleSettingsModal();
                    break;
                case 'k': // Search
                    e.preventDefault();
                    document.getElementById('search-input')?.focus();
                    break;
                case 'r': // Refresh/render
                    if (e.shiftKey) {
                        e.preventDefault();
                        this.refresh();
                    }
                    break;
                case 's': // Save
                    e.preventDefault();
                    this.taskManager?.saveTasks();
                    Utils.showToast('💾 Tasks saved', 'success');
                    break;
            }
        }
        
        // Function keys
        switch (e.key) {
            case 'F1':
                e.preventDefault();
                voice.showHelp();
                break;
            case 'F2':
                e.preventDefault();
                voice.start();
                break;
        }
    }
    
    showWelcomeMessage() {
        const isFirstTime = !storage.get('has_visited', false);
        
        if (isFirstTime) {
            setTimeout(() => {
                Utils.showToast('👋 Welcome to Smart To-Do List!', 'success', 5000);
                storage.set('has_visited', true);
                
                // Show feature tour after welcome
                setTimeout(() => {
                    this.showFeatureTour();
                }, 2000);
            }, 1000);
        }
    }
    
    showFeatureTour() {
        const features = [
            {
                element: '#voice-btn',
                title: 'Voice Commands',
                description: 'Click here or press F2 to add tasks with your voice!'
            },
            {
                element: '#theme-select',
                title: 'Themes',
                description: 'Choose from 6 beautiful themes to customize your experience.'
            },
            {
                element: '.analytics-panel',
                title: 'Analytics',
                description: 'Track your productivity with detailed statistics.'
            },
            {
                element: '.filter-buttons',
                title: 'Filters',
                description: 'Filter tasks by status or priority to stay organized.'
            }
        ];
        
        // Simple feature tour implementation
        let currentFeature = 0;
        
        const showFeature = () => {
            if (currentFeature >= features.length) return;
            
            const feature = features[currentFeature];
            const element = document.querySelector(feature.element);
            
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                
                // Highlight element
                element.style.outline = '3px solid var(--primary-color)';
                element.style.outlineOffset = '4px';
                
                Utils.showToast(`💡 ${feature.title}: ${feature.description}`, 'info', 4000);
                
                setTimeout(() => {
                    element.style.outline = '';
                    element.style.outlineOffset = '';
                    currentFeature++;
                    
                    if (currentFeature < features.length) {
                        setTimeout(showFeature, 1000);
                    }
                }, 4000);
            } else {
                currentFeature++;
                showFeature();
            }
        };
        
        showFeature();
    }
    
    checkForUpdates() {
        // Check if this is a new version
        const currentVersion = CONFIG.VERSION;
        const lastVersion = storage.get('app_version', null);
        
        if (lastVersion && lastVersion !== currentVersion) {
            Utils.showToast(`🎉 Updated to version ${currentVersion}!`, 'success');
            this.showUpdateNotes(lastVersion, currentVersion);
        }
        
        storage.set('app_version', currentVersion);
    }
    
    showUpdateNotes(oldVersion, newVersion) {
        const updateNotes = {
            '1.0.0': [
                '🎉 Initial release!',
                '📝 Full task management with CRUD operations',
                '🎤 Voice command integration',
                '🎨 6 beautiful themes',
                '📊 Productivity analytics',
                '🔔 Smart notifications and reminders',
                '💾 Local storage with backup/restore',
                '📱 Responsive design'
            ]
        };
        
        const notes = updateNotes[newVersion];
        if (notes) {
            const notesList = notes.map(note => `• ${note}`).join('\n');
            
            // Show update modal
            const modal = document.createElement('div');
            modal.className = 'modal show';
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>🎉 What's New in v${newVersion}</h3>
                        <button class="close-btn" onclick="this.closest('.modal').remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <pre style="white-space: pre-wrap; font-family: inherit; line-height: 1.6;">${notesList}</pre>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            setTimeout(() => {
                if (modal.parentNode) {
                    modal.parentNode.removeChild(modal);
                }
            }, 10000);
        }
    }
    
    refresh() {
        // Reload data and re-render
        if (this.taskManager) {
            this.taskManager.loadTasks();
            this.taskManager.render();
            this.updateAnalyticsDisplay();
        }
        
        Utils.showToast('🔄 App refreshed', 'info');
    }
    
    // Methods exposed for voice commands
    addTask() {
        return this.taskManager?.addTask();
    }
    
    deleteTaskByText(text) {
        return this.taskManager?.deleteTaskByText(text);
    }
    
    completeTaskByText(text) {
        return this.taskManager?.completeTaskByText(text);
    }
    
    setFilter(filter) {
        this.taskManager?.setFilter(filter);
    }
    
    setTheme(theme) {
        return themeManager?.setTheme(theme);
    }
    
    clearCompleted() {
        this.taskManager?.clearCompleted();
    }
    
    exportTasks() {
        this.taskManager?.exportTasks();
    }
    
    updateAnalyticsDisplay() {
        if (!this.taskManager) return;
        
        const stats = analytics.getCurrentStats(this.taskManager.tasks);
        
        // Update main stats
        const elements = {
            'total-tasks': stats.total,
            'completed-tasks': stats.completed,
            'pending-tasks': stats.pending,
            'completion-rate': `${stats.completionRate}%`
        };
        
        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
        
        // Animate stat changes
        Object.keys(elements).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.classList.add('updated');
                setTimeout(() => {
                    element.classList.remove('updated');
                }, 600);
            }
        });
    }
    
    // Debug and development methods
    getAppState() {
        return {
            isInitialized: this.isInitialized,
            tasksCount: this.taskManager?.tasks.length || 0,
            currentFilter: this.taskManager?.currentFilter,
            currentTheme: themeManager?.currentTheme,
            settings: this.settings,
            storageInfo: storage.getStorageInfo(),
            voiceStats: voice?.getStats(),
            notificationStats: notifications?.getStats(),
            themeStats: themeManager?.getThemeStats()
        };
    }
    
    exportAppData() {
        const data = {
            version: CONFIG.VERSION,
            exportDate: new Date().toISOString(),
            tasks: storage.exportData(),
            analytics: analytics.exportData(),
            settings: this.settings,
            appState: this.getAppState()
        };
        
        const jsonData = JSON.stringify(data, null, 2);
        const filename = `smart-todo-backup-${new Date().toISOString().split('T')[0]}.json`;
        
        Utils.downloadFile(jsonData, filename, 'application/json');
        Utils.showToast('📦 Complete backup exported', 'success');
    }
    
    cleanup() {
        console.log('🧹 Cleaning up Smart To-Do List App...');
        
        // Save any pending changes
        if (this.taskManager) {
            this.taskManager.saveTasks();
        }
        
        // Clear intervals and timeouts
        if (themeManager) {
            themeManager.destroy();
        }
        
        // Close notifications
        if (notifications) {
            notifications.closeAllNotifications();
        }
        
        console.log('✅ Cleanup completed');
    }
}

// Initialize the application when DOM is ready
let app;

function initializeApp() {
    if (typeof window !== 'undefined') {
        app = new SmartTodoApp();
        
        // Make app globally available for debugging and voice commands
        window.app = app;
        
        // Register service worker for PWA features (future enhancement)
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js').catch(() => {
                // Service worker not available, that's okay
            });
        }
    }
}

// Start the app
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SmartTodoApp;
}