// Local Storage Manager
class StorageManager {
    constructor() {
        this.isSupported = this.checkStorageSupport();
        if (!this.isSupported) {
            console.warn('LocalStorage is not supported. Data will not persist.');
        }
    }
    
    checkStorageSupport() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }
    
    // Generic storage methods
    set(key, value) {
        if (!this.isSupported) return false;
        
        try {
            const serializedValue = JSON.stringify(value);
            localStorage.setItem(key, serializedValue);
            return true;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            return false;
        }
    }
    
    get(key, defaultValue = null) {
        if (!this.isSupported) return defaultValue;
        
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return defaultValue;
        }
    }
    
    remove(key) {
        if (!this.isSupported) return false;
        
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing from localStorage:', error);
            return false;
        }
    }
    
    clear() {
        if (!this.isSupported) return false;
        
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    }
    
    // Task-specific methods
    saveTasks(tasks) {
        const tasksData = tasks.map(task => task.toJSON ? task.toJSON() : task);
        return this.set(CONFIG.STORAGE_KEYS.TASKS, tasksData);
    }
    
    loadTasks() {
        const tasksData = this.get(CONFIG.STORAGE_KEYS.TASKS, []);
        return tasksData.map(taskData => new Task(taskData));
    }
    
    // Settings methods
    saveSettings(settings) {
        return this.set(CONFIG.STORAGE_KEYS.SETTINGS, settings);
    }
    
    loadSettings() {
        return this.get(CONFIG.STORAGE_KEYS.SETTINGS, CONFIG.DEFAULT_SETTINGS);
    }
    
    // Analytics methods
    saveAnalytics(analytics) {
        return this.set(CONFIG.STORAGE_KEYS.ANALYTICS, analytics);
    }
    
    loadAnalytics() {
        return this.get(CONFIG.STORAGE_KEYS.ANALYTICS, {
            totalTasksCreated: 0,
            totalTasksCompleted: 0,
            averageCompletionTime: 0,
            productivityStreak: 0,
            lastActiveDate: null,
            weeklyStats: {},
            monthlyStats: {},
            categoryStats: {},
            priorityStats: {}
        });
    }
    
    // Theme methods
    saveTheme(theme) {
        return this.set(CONFIG.STORAGE_KEYS.THEME, theme);
    }
    
    loadTheme() {
        return this.get(CONFIG.STORAGE_KEYS.THEME, CONFIG.DEFAULT_SETTINGS.theme);
    }
    
    // Backup and restore
    exportData() {
        const data = {
            tasks: this.get(CONFIG.STORAGE_KEYS.TASKS, []),
            settings: this.get(CONFIG.STORAGE_KEYS.SETTINGS, CONFIG.DEFAULT_SETTINGS),
            analytics: this.get(CONFIG.STORAGE_KEYS.ANALYTICS, {}),
            theme: this.get(CONFIG.STORAGE_KEYS.THEME, CONFIG.DEFAULT_SETTINGS.theme),
            exportDate: new Date().toISOString(),
            version: CONFIG.VERSION
        };
        
        return JSON.stringify(data, null, 2);
    }
    
    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            // Validate data structure
            if (!data || typeof data !== 'object') {
                throw new Error('Invalid data format');
            }
            
            // Import tasks
            if (data.tasks && Array.isArray(data.tasks)) {
                this.set(CONFIG.STORAGE_KEYS.TASKS, data.tasks);
            }
            
            // Import settings
            if (data.settings && typeof data.settings === 'object') {
                const settings = { ...CONFIG.DEFAULT_SETTINGS, ...data.settings };
                this.set(CONFIG.STORAGE_KEYS.SETTINGS, settings);
            }
            
            // Import analytics
            if (data.analytics && typeof data.analytics === 'object') {
                this.set(CONFIG.STORAGE_KEYS.ANALYTICS, data.analytics);
            }
            
            // Import theme
            if (data.theme && typeof data.theme === 'string') {
                this.set(CONFIG.STORAGE_KEYS.THEME, data.theme);
            }
            
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }
    
    // Storage usage information
    getStorageInfo() {
        if (!this.isSupported) {
            return {
                used: 0,
                available: 0,
                total: 0,
                percentage: 0
            };
        }
        
        let totalSize = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                totalSize += localStorage[key].length + key.length;
            }
        }
        
        // Convert to KB
        const usedKB = Math.round(totalSize / 1024 * 100) / 100;
        
        // Estimate available storage (localStorage typically has ~5-10MB limit)
        const estimatedTotalKB = 5120; // 5MB in KB
        const availableKB = Math.max(0, estimatedTotalKB - usedKB);
        const percentage = Math.round((usedKB / estimatedTotalKB) * 100);
        
        return {
            used: usedKB,
            available: availableKB,
            total: estimatedTotalKB,
            percentage: percentage
        };
    }
    
    // Cleanup old data
    cleanup() {
        try {
            // Remove old analytics data (keep only last 6 months)
            const analytics = this.loadAnalytics();
            const sixMonthsAgo = new Date();
            sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
            
            // Clean up weekly stats
            if (analytics.weeklyStats) {
                Object.keys(analytics.weeklyStats).forEach(week => {
                    const weekDate = new Date(week);
                    if (weekDate < sixMonthsAgo) {
                        delete analytics.weeklyStats[week];
                    }
                });
            }
            
            // Clean up monthly stats (keep last 12 months)
            if (analytics.monthlyStats) {
                const twelveMonthsAgo = new Date();
                twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
                
                Object.keys(analytics.monthlyStats).forEach(month => {
                    const monthDate = new Date(month + '-01');
                    if (monthDate < twelveMonthsAgo) {
                        delete analytics.monthlyStats[month];
                    }
                });
            }
            
            this.saveAnalytics(analytics);
            
            // Remove completed tasks older than 3 months
            const tasks = this.loadTasks();
            const threeMonthsAgo = new Date();
            threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
            
            const filteredTasks = tasks.filter(task => {
                if (!task.completed) return true;
                if (!task.completedAt) return true;
                return new Date(task.completedAt) >= threeMonthsAgo;
            });
            
            if (filteredTasks.length !== tasks.length) {
                this.saveTasks(filteredTasks);
                console.log(`Cleaned up ${tasks.length - filteredTasks.length} old completed tasks`);
            }
            
            return true;
        } catch (error) {
            console.error('Error during cleanup:', error);
            return false;
        }
    }
    
    // Migration methods for future versions
    migrate() {
        const currentVersion = CONFIG.VERSION;
        const storedVersion = this.get('app_version', '1.0.0');
        
        if (storedVersion !== currentVersion) {
            console.log(`Migrating from version ${storedVersion} to ${currentVersion}`);
            
            // Perform version-specific migrations here
            switch (storedVersion) {
                case '1.0.0':
                    // Migration logic for future versions
                    break;
                default:
                    break;
            }
            
            // Update stored version
            this.set('app_version', currentVersion);
        }
    }
}

// Create global storage instance
const storage = new StorageManager();

// Auto-cleanup on app load (runs once per day)
const lastCleanup = storage.get('last_cleanup');
const today = new Date().toDateString();

if (lastCleanup !== today) {
    storage.cleanup();
    storage.set('last_cleanup', today);
}

// Run migration check
storage.migrate();

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageManager;
}