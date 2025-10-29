// Notifications Manager
class NotificationsManager {
    constructor() {
        this.permission = 'default';
        this.isSupported = 'Notification' in window;
        this.activeNotifications = new Map();
        this.reminders = new Map();
        this.settings = this.loadSettings();
        
        this.checkPermission();
        this.initializeReminders();
    }
    
    loadSettings() {
        const appSettings = storage.loadSettings();
        return {
            enabled: appSettings.notifications || true,
            sound: appSettings.soundEffects || true,
            quotes: appSettings.motivationalQuotes || true,
            reminders: true,
            reminderTime: appSettings.reminderTime || 30 // minutes before due date
        };
    }
    
    checkPermission() {
        if (!this.isSupported) {
            console.warn('Notifications not supported in this browser');
            return;
        }
        
        this.permission = Notification.permission;
        
        if (this.permission === 'default') {
            this.showPermissionBanner();
        }
    }
    
    async requestPermission() {
        if (!this.isSupported) {
            Utils.showToast('❌ Notifications not supported in this browser', 'error');
            return false;
        }
        
        try {
            this.permission = await Notification.requestPermission();
            
            if (this.permission === 'granted') {
                Utils.showToast('✅ Notifications enabled!', 'success');
                this.hidePermissionBanner();
                this.settings.enabled = true;
                this.saveSettings();
                return true;
            } else {
                Utils.showToast('❌ Notification permission denied', 'warning');
                return false;
            }
        } catch (error) {
            console.error('Error requesting notification permission:', error);
            Utils.showToast('❌ Failed to request notification permission', 'error');
            return false;
        }
    }
    
    showPermissionBanner() {
        const banner = document.getElementById('notification-banner');
        if (banner) {
            banner.classList.remove('hidden');
            
            // Event listeners for banner buttons
            const enableBtn = document.getElementById('enable-notifications');
            const dismissBtn = document.getElementById('dismiss-banner');
            
            if (enableBtn) {
                enableBtn.addEventListener('click', () => {
                    this.requestPermission();
                });
            }
            
            if (dismissBtn) {
                dismissBtn.addEventListener('click', () => {
                    this.hidePermissionBanner();
                });
            }
        }
    }
    
    hidePermissionBanner() {
        const banner = document.getElementById('notification-banner');
        if (banner) {
            banner.classList.add('hidden');
        }
    }
    
    show(title, options = {}) {
        if (!this.canShowNotifications()) {
            return null;
        }
        
        const defaultOptions = {
            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">📝</text></svg>',
            badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">✅</text></svg>',
            tag: 'smart-todo',
            requireInteraction: false,
            ...options
        };
        
        try {
            const notification = new Notification(title, defaultOptions);
            
            // Store notification reference
            const id = Date.now().toString();
            this.activeNotifications.set(id, notification);
            
            // Auto-close after 5 seconds if not requiring interaction
            if (!defaultOptions.requireInteraction) {
                setTimeout(() => {
                    notification.close();
                    this.activeNotifications.delete(id);
                }, 5000);
            }
            
            // Handle click events
            notification.onclick = () => {
                window.focus();
                notification.close();
                this.activeNotifications.delete(id);
                
                if (options.onClick) {
                    options.onClick();
                }
            };
            
            // Handle close events
            notification.onclose = () => {
                this.activeNotifications.delete(id);
            };
            
            // Handle error events
            notification.onerror = (error) => {
                console.error('Notification error:', error);
                this.activeNotifications.delete(id);
            };
            
            // Play sound if enabled
            if (this.settings.sound && options.sound !== false) {
                this.playNotificationSound();
            }
            
            return notification;
        } catch (error) {
            console.error('Failed to show notification:', error);
            return null;
        }
    }
    
    showTaskReminder(task) {
        if (!this.settings.reminders) return;
        
        const dueDate = new Date(task.dueDate);
        const now = new Date();
        const timeDiff = dueDate - now;
        const minutesUntilDue = Math.floor(timeDiff / (1000 * 60));
        
        let title, body;
        
        if (minutesUntilDue <= 0) {
            title = '⚠️ Task Overdue!';
            body = `"${task.text}" was due ${Math.abs(minutesUntilDue)} minutes ago`;
        } else if (minutesUntilDue <= 60) {
            title = '⏰ Task Due Soon!';
            body = `"${task.text}" is due in ${minutesUntilDue} minutes`;
        } else {
            const hoursUntilDue = Math.floor(minutesUntilDue / 60);
            title = '📅 Upcoming Task';
            body = `"${task.text}" is due in ${hoursUntilDue} hour${hoursUntilDue !== 1 ? 's' : ''}`;
        }
        
        return this.show(title, {
            body: body,
            tag: `reminder-${task.id}`,
            requireInteraction: minutesUntilDue <= 0,
            onClick: () => {
                // Scroll to task or highlight it
                this.highlightTask(task.id);
            }
        });
    }
    
    showTaskCompleted(task) {
        if (!this.settings.enabled) return;
        
        const title = '✅ Task Completed!';
        const body = `Great job completing "${task.text}"!`;
        
        const notification = this.show(title, {
            body: body,
            tag: `completed-${task.id}`
        });
        
        // Show motivational quote if enabled
        if (this.settings.quotes) {
            setTimeout(() => {
                this.showMotivationalQuote();
            }, 1000);
        }
        
        return notification;
    }
    
    showTaskAdded(task) {
        if (!this.settings.enabled) return;
        
        const title = '📝 Task Added';
        const body = `Added "${task.text}" to your todo list`;
        
        return this.show(title, {
            body: body,
            tag: `added-${task.id}`
        });
    }
    
    showMotivationalQuote() {
        if (!this.settings.quotes || !this.settings.enabled) return;
        
        const quote = this.getRandomQuote();
        
        // Show in notification
        const notification = this.show('💪 Stay Motivated!', {
            body: `"${quote.text}" - ${quote.author}`,
            tag: 'motivational-quote',
            requireInteraction: true
        });
        
        // Also show in modal
        this.showQuoteModal(quote);
        
        return notification;
    }
    
    showQuoteModal(quote) {
        const modal = document.getElementById('quote-modal');
        const quoteText = document.getElementById('quote-text');
        const quoteAuthor = document.getElementById('quote-author');
        const closeBtn = document.getElementById('close-quote');
        
        if (modal && quoteText && quoteAuthor) {
            quoteText.textContent = `"${quote.text}"`;
            quoteAuthor.textContent = `— ${quote.author}`;
            
            modal.classList.add('show');
            
            // Close button handler
            if (closeBtn) {
                closeBtn.onclick = () => {
                    modal.classList.remove('show');
                };
            }
            
            // Close on background click
            modal.onclick = (e) => {
                if (e.target === modal) {
                    modal.classList.remove('show');
                }
            };
            
            // Auto-close after 8 seconds
            setTimeout(() => {
                modal.classList.remove('show');
            }, 8000);
        }
    }
    
    getRandomQuote() {
        const quotes = CONFIG.QUOTES;
        return quotes[Math.floor(Math.random() * quotes.length)];
    }
    
    scheduleReminder(task) {
        if (!task.dueDate || !this.settings.reminders) return;
        
        const dueDate = new Date(task.dueDate);
        const reminderTime = new Date(dueDate.getTime() - (this.settings.reminderTime * 60 * 1000));
        const now = new Date();
        
        // Don't schedule if reminder time has passed
        if (reminderTime <= now) return;
        
        const timeUntilReminder = reminderTime - now;
        
        // Clear existing reminder for this task
        this.cancelReminder(task.id);
        
        // Schedule new reminder
        const timeoutId = setTimeout(() => {
            this.showTaskReminder(task);
            this.reminders.delete(task.id);
        }, timeUntilReminder);
        
        this.reminders.set(task.id, timeoutId);
        
        console.log(`Reminder scheduled for task "${task.text}" at ${reminderTime}`);
    }
    
    cancelReminder(taskId) {
        const timeoutId = this.reminders.get(taskId);
        if (timeoutId) {
            clearTimeout(timeoutId);
            this.reminders.delete(taskId);
        }
    }
    
    initializeReminders() {
        // Schedule reminders for existing tasks
        if (window.app && window.app.tasks) {
            window.app.tasks.forEach(task => {
                if (task.dueDate && !task.completed) {
                    this.scheduleReminder(task);
                }
            });
        }
    }
    
    highlightTask(taskId) {
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {
            taskElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            taskElement.classList.add('highlighted');
            
            setTimeout(() => {
                taskElement.classList.remove('highlighted');
            }, 3000);
        }
    }
    
    playNotificationSound() {
        if (!this.settings.sound) return;
        
        try {
            const audio = new Audio(CONFIG.SOUNDS.TASK_COMPLETE);
            audio.volume = 0.3;
            audio.play().catch(error => {
                console.warn('Could not play notification sound:', error);
            });
        } catch (error) {
            console.warn('Audio not supported:', error);
        }
    }
    
    canShowNotifications() {
        return this.isSupported && 
               this.permission === 'granted' && 
               this.settings.enabled;
    }
    
    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        this.saveSettings();
        
        // Re-initialize reminders if settings changed
        if (newSettings.reminders !== undefined || newSettings.reminderTime !== undefined) {
            this.clearAllReminders();
            this.initializeReminders();
        }
    }
    
    saveSettings() {
        const currentSettings = storage.loadSettings();
        const updatedSettings = {
            ...currentSettings,
            notifications: this.settings.enabled,
            soundEffects: this.settings.sound,
            motivationalQuotes: this.settings.quotes,
            reminderTime: this.settings.reminderTime
        };
        storage.saveSettings(updatedSettings);
    }
    
    clearAllReminders() {
        this.reminders.forEach((timeoutId) => {
            clearTimeout(timeoutId);
        });
        this.reminders.clear();
    }
    
    closeAllNotifications() {
        this.activeNotifications.forEach((notification) => {
            notification.close();
        });
        this.activeNotifications.clear();
    }
    
    // Test notification
    test() {
        if (!this.canShowNotifications()) {
            Utils.showToast('❌ Notifications not available. Please enable them first.', 'warning');
            return;
        }
        
        this.show('🧪 Test Notification', {
            body: 'If you can see this, notifications are working!',
            tag: 'test-notification'
        });
    }
    
    // Get notification statistics
    getStats() {
        return {
            isSupported: this.isSupported,
            permission: this.permission,
            canShow: this.canShowNotifications(),
            activeCount: this.activeNotifications.size,
            remindersCount: this.reminders.size,
            settings: { ...this.settings }
        };
    }
    
    // Daily reminder summary
    showDailySummary(tasks) {
        if (!this.canShowNotifications()) return;
        
        const today = new Date().toDateString();
        const todayTasks = tasks.filter(task => {
            const taskDate = new Date(task.createdAt).toDateString();
            return taskDate === today;
        });
        
        const completed = todayTasks.filter(task => task.completed).length;
        const pending = todayTasks.length - completed;
        
        let title = '📊 Daily Summary';
        let body = `Today: ${completed} completed, ${pending} pending`;
        
        if (completed > 0) {
            body += `. Great work! 🎉`;
        } else if (pending > 0) {
            body += `. Time to get productive! 💪`;
        }
        
        return this.show(title, {
            body: body,
            tag: 'daily-summary',
            requireInteraction: false
        });
    }
    
    // Productivity streak notification
    showStreakNotification(streak) {
        if (!this.canShowNotifications() || streak < 2) return;
        
        const title = '🔥 Productivity Streak!';
        let body = `You're on a ${streak}-day streak!`;
        
        if (streak >= 7) {
            body += ' Amazing consistency! 🏆';
        } else if (streak >= 3) {
            body += ' Keep it up! 💪';
        }
        
        return this.show(title, {
            body: body,
            tag: 'productivity-streak'
        });
    }
}

// Create global notifications instance
const notifications = new NotificationsManager();

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotificationsManager;
}