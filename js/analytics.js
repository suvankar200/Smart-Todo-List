// Analytics Manager
class AnalyticsManager {
    constructor() {
        this.analytics = storage.loadAnalytics();
        this.initializeAnalytics();
    }
    
    initializeAnalytics() {
        // Ensure all required properties exist
        const defaultAnalytics = {
            totalTasksCreated: 0,
            totalTasksCompleted: 0,
            averageCompletionTime: 0,
            productivityStreak: 0,
            lastActiveDate: null,
            weeklyStats: {},
            monthlyStats: {},
            categoryStats: {},
            priorityStats: {},
            dailyGoal: 5,
            weeklyGoal: 25,
            monthlyGoal: 100
        };
        
        this.analytics = { ...defaultAnalytics, ...this.analytics };
        this.save();
    }
    
    // Task creation tracking
    trackTaskCreated(task) {
        this.analytics.totalTasksCreated++;
        this.updateCategoryStats(task.category, 'created');
        this.updatePriorityStats(task.priority, 'created');
        this.updateDateStats('created');
        this.updateLastActive();
        this.save();
        this.updateDisplay();
    }
    
    // Task completion tracking
    trackTaskCompleted(task) {
        this.analytics.totalTasksCompleted++;
        this.updateCategoryStats(task.category, 'completed');
        this.updatePriorityStats(task.priority, 'completed');
        this.updateDateStats('completed');
        this.updateCompletionTime(task);
        this.updateProductivityStreak();
        this.updateLastActive();
        this.save();
        this.updateDisplay();
    }
    
    // Task deletion tracking
    trackTaskDeleted(task) {
        if (task.completed) {
            this.analytics.totalTasksCompleted = Math.max(0, this.analytics.totalTasksCompleted - 1);
        }
        this.analytics.totalTasksCreated = Math.max(0, this.analytics.totalTasksCreated - 1);
        this.updateCategoryStats(task.category, 'deleted');
        this.updatePriorityStats(task.priority, 'deleted');
        this.save();
        this.updateDisplay();
    }
    
    // Update category statistics
    updateCategoryStats(category, action) {
        if (!this.analytics.categoryStats[category]) {
            this.analytics.categoryStats[category] = {
                created: 0,
                completed: 0,
                deleted: 0
            };
        }
        
        this.analytics.categoryStats[category][action]++;
    }
    
    // Update priority statistics
    updatePriorityStats(priority, action) {
        if (!this.analytics.priorityStats[priority]) {
            this.analytics.priorityStats[priority] = {
                created: 0,
                completed: 0,
                deleted: 0
            };
        }
        
        this.analytics.priorityStats[priority][action]++;
    }
    
    // Update date-based statistics
    updateDateStats(action) {
        const now = new Date();
        const weekKey = this.getWeekKey(now);
        const monthKey = this.getMonthKey(now);
        
        // Weekly stats
        if (!this.analytics.weeklyStats[weekKey]) {
            this.analytics.weeklyStats[weekKey] = {
                created: 0,
                completed: 0,
                startDate: this.getWeekStart(now).toISOString()
            };
        }
        this.analytics.weeklyStats[weekKey][action]++;
        
        // Monthly stats
        if (!this.analytics.monthlyStats[monthKey]) {
            this.analytics.monthlyStats[monthKey] = {
                created: 0,
                completed: 0
            };
        }
        this.analytics.monthlyStats[monthKey][action]++;
    }
    
    // Update completion time tracking
    updateCompletionTime(task) {
        if (task.createdAt && task.completedAt) {
            const createdTime = new Date(task.createdAt);
            const completedTime = new Date(task.completedAt);
            const completionTimeHours = (completedTime - createdTime) / (1000 * 60 * 60);
            
            // Update running average
            const totalCompleted = this.analytics.totalTasksCompleted;
            const currentAverage = this.analytics.averageCompletionTime;
            this.analytics.averageCompletionTime = 
                ((currentAverage * (totalCompleted - 1)) + completionTimeHours) / totalCompleted;
        }
    }
    
    // Update productivity streak
    updateProductivityStreak() {
        const today = new Date().toDateString();
        const lastActive = this.analytics.lastActiveDate;
        
        if (lastActive) {
            const lastActiveDate = new Date(lastActive).toDateString();
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayString = yesterday.toDateString();
            
            if (lastActiveDate === today) {
                // Already active today, streak continues
                return;
            } else if (lastActiveDate === yesterdayString) {
                // Was active yesterday, increment streak
                this.analytics.productivityStreak++;
            } else {
                // Gap in activity, reset streak
                this.analytics.productivityStreak = 1;
            }
        } else {
            // First time tracking
            this.analytics.productivityStreak = 1;
        }
    }
    
    // Update last active date
    updateLastActive() {
        this.analytics.lastActiveDate = new Date().toISOString();
    }
    
    // Get week key for statistics
    getWeekKey(date) {
        const weekStart = this.getWeekStart(date);
        return weekStart.toISOString().split('T')[0];
    }
    
    // Get month key for statistics
    getMonthKey(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    }
    
    // Get start of week (Monday)
    getWeekStart(date) {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
        return new Date(d.setDate(diff));
    }
    
    // Calculate current statistics
    getCurrentStats(tasks) {
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(task => task.completed).length;
        const pendingTasks = totalTasks - completedTasks;
        const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        
        return {
            total: totalTasks,
            completed: completedTasks,
            pending: pendingTasks,
            completionRate: completionRate
        };
    }
    
    // Get today's progress
    getTodayProgress(tasks) {
        const today = new Date().toDateString();
        const todayTasks = tasks.filter(task => {
            const taskDate = new Date(task.createdAt).toDateString();
            return taskDate === today;
        });
        
        const completedToday = todayTasks.filter(task => task.completed).length;
        const dailyGoal = this.analytics.dailyGoal;
        const progress = Math.min(100, Math.round((completedToday / dailyGoal) * 100));
        
        return {
            completed: completedToday,
            goal: dailyGoal,
            progress: progress,
            remaining: Math.max(0, dailyGoal - completedToday)
        };
    }
    
    // Get week's progress
    getWeekProgress(tasks) {
        const weekStart = this.getWeekStart(new Date());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        
        const weekTasks = tasks.filter(task => {
            const taskDate = new Date(task.createdAt);
            return taskDate >= weekStart && taskDate <= weekEnd;
        });
        
        const completedThisWeek = weekTasks.filter(task => task.completed).length;
        const weeklyGoal = this.analytics.weeklyGoal;
        const progress = Math.min(100, Math.round((completedThisWeek / weeklyGoal) * 100));
        
        return {
            completed: completedThisWeek,
            goal: weeklyGoal,
            progress: progress,
            remaining: Math.max(0, weeklyGoal - completedThisWeek)
        };
    }
    
    // Get category breakdown
    getCategoryBreakdown(tasks) {
        const breakdown = {};
        
        tasks.forEach(task => {
            if (!breakdown[task.category]) {
                breakdown[task.category] = {
                    total: 0,
                    completed: 0,
                    pending: 0
                };
            }
            
            breakdown[task.category].total++;
            if (task.completed) {
                breakdown[task.category].completed++;
            } else {
                breakdown[task.category].pending++;
            }
        });
        
        // Calculate percentages
        Object.keys(breakdown).forEach(category => {
            const stats = breakdown[category];
            stats.completionRate = stats.total > 0 ? 
                Math.round((stats.completed / stats.total) * 100) : 0;
        });
        
        return breakdown;
    }
    
    // Get priority breakdown
    getPriorityBreakdown(tasks) {
        const breakdown = {};
        
        tasks.forEach(task => {
            if (!breakdown[task.priority]) {
                breakdown[task.priority] = {
                    total: 0,
                    completed: 0,
                    pending: 0
                };
            }
            
            breakdown[task.priority].total++;
            if (task.completed) {
                breakdown[task.priority].completed++;
            } else {
                breakdown[task.priority].pending++;
            }
        });
        
        // Calculate percentages
        Object.keys(breakdown).forEach(priority => {
            const stats = breakdown[priority];
            stats.completionRate = stats.total > 0 ? 
                Math.round((stats.completed / stats.total) * 100) : 0;
        });
        
        return breakdown;
    }
    
    // Update display elements
    updateDisplay() {
        // This will be called from the main app to update analytics display
        if (typeof window !== 'undefined' && window.app && window.app.updateAnalyticsDisplay) {
            window.app.updateAnalyticsDisplay();
        }
    }
    
    // Save analytics to storage
    save() {
        storage.saveAnalytics(this.analytics);
    }
    
    // Reset analytics (for testing or user request)
    reset() {
        this.analytics = {
            totalTasksCreated: 0,
            totalTasksCompleted: 0,
            averageCompletionTime: 0,
            productivityStreak: 0,
            lastActiveDate: null,
            weeklyStats: {},
            monthlyStats: {},
            categoryStats: {},
            priorityStats: {},
            dailyGoal: 5,
            weeklyGoal: 25,
            monthlyGoal: 100
        };
        this.save();
        this.updateDisplay();
    }
    
    // Get summary report
    getSummaryReport(tasks) {
        const currentStats = this.getCurrentStats(tasks);
        const todayProgress = this.getTodayProgress(tasks);
        const weekProgress = this.getWeekProgress(tasks);
        const categoryBreakdown = this.getCategoryBreakdown(tasks);
        const priorityBreakdown = this.getPriorityBreakdown(tasks);
        
        return {
            overview: {
                totalTasksCreated: this.analytics.totalTasksCreated,
                totalTasksCompleted: this.analytics.totalTasksCompleted,
                averageCompletionTime: Math.round(this.analytics.averageCompletionTime * 10) / 10,
                productivityStreak: this.analytics.productivityStreak,
                lastActiveDate: this.analytics.lastActiveDate
            },
            current: currentStats,
            today: todayProgress,
            week: weekProgress,
            categories: categoryBreakdown,
            priorities: priorityBreakdown
        };
    }
    
    // Export analytics data
    exportData() {
        return {
            analytics: this.analytics,
            exportDate: new Date().toISOString(),
            summary: this.getSummaryReport([]) // Tasks will be provided by caller
        };
    }
}

// Create global analytics instance
const analytics = new AnalyticsManager();

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AnalyticsManager;
}