// AI-Powered Task Suggestions System
class TaskAI {
    constructor() {
        this.patterns = {
            timePatterns: {},
            categoryPatterns: {},
            completionTimes: {},
            wordFrequency: {},
            userBehavior: {}
        };
        
        this.suggestions = [];
        this.learningEnabled = true;
        this.app = null;
        this.taskManager = null;
        
        this.loadPatterns();
        this.initAI();
    }
    
    // Initialize with app reference
    initialize(app) {
        this.app = app;
        this.taskManager = app.taskManager;
        console.log('🤖 AI system initialized with app reference');
        
        // Generate initial suggestions
        setTimeout(() => {
            this.generateSuggestions();
            if (this.app) {
                this.app.updateAISuggestions();
            }
        }, 1000);
    }
    
    initAI() {
        // Start pattern learning
        this.startPatternLearning();
        
        // Initialize suggestion engine
        this.suggestionEngine = new SuggestionEngine(this.patterns);
        
        // Bind events for learning
        this.bindLearningEvents();
    }
    
    loadPatterns() {
        const saved = localStorage.getItem('taskAI-patterns');
        if (saved) {
            try {
                this.patterns = { ...this.patterns, ...JSON.parse(saved) };
            } catch (e) {
                console.warn('Failed to load AI patterns:', e);
            }
        }
    }
    
    savePatterns() {
        try {
            localStorage.setItem('taskAI-patterns', JSON.stringify(this.patterns));
        } catch (e) {
            console.warn('Failed to save AI patterns:', e);
        }
    }
    
    bindLearningEvents() {
        // Learn from task creation
        document.addEventListener('taskCreated', (e) => {
            this.learnFromTaskCreation(e.detail.task);
        });
        
        // Learn from task completion
        document.addEventListener('taskCompleted', (e) => {
            this.learnFromTaskCompletion(e.detail.task);
        });
        
        // Learn from task deletion
        document.addEventListener('taskDeleted', (e) => {
            this.learnFromTaskDeletion(e.detail.task);
        });
    }
    
    startPatternLearning() {
        // Analyze usage patterns every 5 minutes
        setInterval(() => {
            if (this.learningEnabled) {
                this.analyzeUsagePatterns();
                this.generateSuggestions();
                this.savePatterns();
            }
        }, 5 * 60 * 1000);
    }
    
    learnFromTaskCreation(task) {
        const now = new Date();
        const hour = now.getHours();
        const dayOfWeek = now.getDay();
        const timeKey = `${dayOfWeek}-${hour}`;
        
        // Learn time patterns
        if (!this.patterns.timePatterns[timeKey]) {
            this.patterns.timePatterns[timeKey] = [];
        }
        this.patterns.timePatterns[timeKey].push({
            text: task.text,
            category: this.extractCategory(task.text),
            timestamp: now.getTime()
        });
        
        // Learn word frequency
        this.analyzeWordFrequency(task.text);
        
        // Track user behavior
        this.trackUserBehavior('create', task);
    }
    
    learnFromTaskCompletion(task) {
        const completionTime = Date.now() - task.created;
        const category = this.extractCategory(task.text);
        
        // Learn completion time patterns
        if (!this.patterns.completionTimes[category]) {
            this.patterns.completionTimes[category] = [];
        }
        this.patterns.completionTimes[category].push(completionTime);
        
        // Keep only recent 50 entries per category
        if (this.patterns.completionTimes[category].length > 50) {
            this.patterns.completionTimes[category] = 
                this.patterns.completionTimes[category].slice(-50);
        }
        
        this.trackUserBehavior('complete', task);
    }
    
    learnFromTaskDeletion(task) {
        this.trackUserBehavior('delete', task);
    }
    
    extractCategory(text) {
        const categories = {
            work: ['work', 'job', 'meeting', 'project', 'deadline', 'email', 'call', 'presentation'],
            personal: ['buy', 'shop', 'home', 'family', 'friend', 'personal', 'self'],
            health: ['exercise', 'gym', 'doctor', 'health', 'medicine', 'walk', 'run'],
            learning: ['study', 'learn', 'read', 'book', 'course', 'practice', 'research'],
            chores: ['clean', 'wash', 'cook', 'dishes', 'laundry', 'organize', 'fix'],
            social: ['party', 'meet', 'date', 'visit', 'social', 'event', 'birthday']
        };
        
        const lowerText = text.toLowerCase();
        
        for (const [category, keywords] of Object.entries(categories)) {
            if (keywords.some(keyword => lowerText.includes(keyword))) {
                return category;
            }
        }
        
        return 'general';
    }
    
    analyzeWordFrequency(text) {
        const words = text.toLowerCase()
            .replace(/[^\w\s]/g, '')
            .split(' ')
            .filter(word => word.length > 2);
        
        words.forEach(word => {
            this.patterns.wordFrequency[word] = (this.patterns.wordFrequency[word] || 0) + 1;
        });
    }
    
    trackUserBehavior(action, task) {
        const hour = new Date().getHours();
        const dayOfWeek = new Date().getDay();
        
        const behaviorKey = `${action}-${dayOfWeek}-${hour}`;
        
        if (!this.patterns.userBehavior[behaviorKey]) {
            this.patterns.userBehavior[behaviorKey] = 0;
        }
        this.patterns.userBehavior[behaviorKey]++;
    }
    
    analyzeUsagePatterns() {
        // Clean old data (keep only last 30 days)
        const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
        
        Object.keys(this.patterns.timePatterns).forEach(timeKey => {
            this.patterns.timePatterns[timeKey] = this.patterns.timePatterns[timeKey]
                .filter(item => item.timestamp > thirtyDaysAgo);
        });
    }
    
    generateSuggestions() {
        this.suggestions = [];
        
        // Time-based suggestions
        this.suggestions.push(...this.getTimeBasedSuggestions());
        
        // Pattern-based suggestions
        this.suggestions.push(...this.getPatternBasedSuggestions());
        
        // Smart suggestions based on incomplete tasks
        this.suggestions.push(...this.getSmartSuggestions());
        
        // Productivity suggestions
        this.suggestions.push(...this.getProductivitySuggestions());
        
        // Add default suggestions if no patterns learned yet
        if (this.suggestions.length === 0) {
            this.suggestions.push(...this.getDefaultSuggestions());
        }
        
        // Remove duplicates and sort by relevance
        this.suggestions = this.suggestions
            .filter((suggestion, index, self) => 
                index === self.findIndex(s => s.text === suggestion.text))
            .sort((a, b) => b.confidence - a.confidence)
            .slice(0, 8); // Limit to 8 suggestions
    }
    
    getDefaultSuggestions() {
        const hour = new Date().getHours();
        const dayOfWeek = new Date().getDay();
        
        const suggestions = [
            {
                text: "Review and organize today's priorities",
                type: 'productivity',
                confidence: 0.8,
                reason: "Daily planning helps focus and productivity"
            },
            {
                text: "Take a 5-minute break to recharge",
                type: 'wellness',
                confidence: 0.6,
                reason: "Regular breaks improve concentration"
            },
            {
                text: "Check and respond to important messages",
                type: 'communication',
                confidence: 0.7,
                reason: "Stay connected and responsive"
            }
        ];
        
        // Morning suggestions
        if (hour >= 6 && hour <= 11) {
            suggestions.push(
                {
                    text: "Plan your most important task for today",
                    type: 'planning',
                    confidence: 0.9,
                    reason: "Morning is best for planning the day"
                },
                {
                    text: "Exercise or stretch for 10 minutes",
                    type: 'health',
                    confidence: 0.7,
                    reason: "Morning exercise boosts energy"
                }
            );
        }
        
        // Afternoon suggestions
        if (hour >= 12 && hour <= 17) {
            suggestions.push(
                {
                    text: "Review progress on today's goals",
                    type: 'review',
                    confidence: 0.6,
                    reason: "Afternoon check-ins help stay on track"
                },
                {
                    text: "Organize your workspace",
                    type: 'organization',
                    confidence: 0.5,
                    reason: "Clean workspace improves focus"
                }
            );
        }
        
        // Evening suggestions
        if (hour >= 18 && hour <= 23) {
            suggestions.push(
                {
                    text: "Reflect on today's accomplishments",
                    type: 'reflection',
                    confidence: 0.8,
                    reason: "Evening reflection builds positive mindset"
                },
                {
                    text: "Prepare tomorrow's priority tasks",
                    type: 'planning',
                    confidence: 0.7,
                    reason: "Evening planning reduces morning stress"
                }
            );
        }
        
        // Weekend suggestions
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            suggestions.push(
                {
                    text: "Plan some leisure time or hobby activities",
                    type: 'personal',
                    confidence: 0.6,
                    reason: "Weekends are great for personal time"
                },
                {
                    text: "Review the week and plan ahead",
                    type: 'planning',
                    confidence: 0.7,
                    reason: "Weekly reviews help maintain momentum"
                }
            );
        }
        
        return suggestions.slice(0, 6); // Return top 6 default suggestions
    }
    
    getTimeBasedSuggestions() {
        const now = new Date();
        const hour = now.getHours();
        const dayOfWeek = now.getDay();
        const timeKey = `${dayOfWeek}-${hour}`;
        
        const suggestions = [];
        const timePattern = this.patterns.timePatterns[timeKey];
        
        if (timePattern && timePattern.length > 0) {
            // Suggest tasks commonly created at this time
            const frequentTasks = this.getFrequentTasks(timePattern);
            
            frequentTasks.forEach(task => {
                suggestions.push({
                    text: task.text,
                    type: 'time-based',
                    confidence: task.frequency / timePattern.length,
                    reason: `You often add similar tasks at this time`
                });
            });
        }
        
        return suggestions;
    }
    
    getPatternBasedSuggestions() {
        const suggestions = [];
        
        // Suggest based on most frequent words
        const topWords = Object.entries(this.patterns.wordFrequency)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);
        
        topWords.forEach(([word, frequency]) => {
            if (frequency > 3) {
                suggestions.push({
                    text: this.generateTaskFromWord(word),
                    type: 'pattern-based',
                    confidence: Math.min(frequency / 20, 0.8),
                    reason: `Based on your frequent use of "${word}"`
                });
            }
        });
        
        return suggestions;
    }
    
    getSmartSuggestions() {
        const suggestions = [];
        
        // Get current tasks from app or task manager
        let currentTasks = [];
        if (this.taskManager && this.taskManager.getTasks) {
            currentTasks = this.taskManager.getTasks();
        } else if (this.app && this.app.taskManager && this.app.taskManager.getTasks) {
            currentTasks = this.app.taskManager.getTasks();
        } else if (window.taskManager && window.taskManager.getTasks) {
            currentTasks = window.taskManager.getTasks();
        }
        
        // Suggest follow-up tasks
        currentTasks.forEach(task => {
            const followUps = this.generateFollowUpTasks(task);
            suggestions.push(...followUps);
        });
        
        // Suggest weekly/monthly recurring tasks
        suggestions.push(...this.getRecurringSuggestions());
        
        return suggestions;
    }
    
    getProductivitySuggestions() {
        const suggestions = [];
        const hour = new Date().getHours();
        
        // Morning productivity suggestions
        if (hour >= 6 && hour <= 10) {
            suggestions.push(
                {
                    text: "Review today's priorities",
                    type: 'productivity',
                    confidence: 0.7,
                    reason: "Good morning routine for productivity"
                },
                {
                    text: "Plan the most important task first",
                    type: 'productivity',
                    confidence: 0.6,
                    reason: "Tackle challenging tasks when energy is high"
                }
            );
        }
        
        // Afternoon suggestions
        if (hour >= 13 && hour <= 15) {
            suggestions.push({
                text: "Take a 15-minute break",
                type: 'productivity',
                confidence: 0.5,
                reason: "Afternoon breaks boost productivity"
            });
        }
        
        // Evening wrap-up suggestions
        if (hour >= 17 && hour <= 19) {
            suggestions.push(
                {
                    text: "Review completed tasks",
                    type: 'productivity',
                    confidence: 0.6,
                    reason: "Good time to reflect on achievements"
                },
                {
                    text: "Prepare tomorrow's task list",
                    type: 'productivity',
                    confidence: 0.7,
                    reason: "Planning ahead reduces morning stress"
                }
            );
        }
        
        return suggestions;
    }
    
    getFrequentTasks(timePattern) {
        const taskCounts = {};
        
        timePattern.forEach(item => {
            const key = item.text.toLowerCase().trim();
            taskCounts[key] = (taskCounts[key] || 0) + 1;
        });
        
        return Object.entries(taskCounts)
            .map(([text, frequency]) => ({ text, frequency }))
            .filter(item => item.frequency > 1)
            .sort((a, b) => b.frequency - a.frequency)
            .slice(0, 3);
    }
    
    generateTaskFromWord(word) {
        const templates = {
            work: [`Complete ${word} project`, `Review ${word} requirements`, `Schedule ${word} meeting`],
            exercise: [`Go for a ${word}`, `Plan ${word} routine`, `Track ${word} progress`],
            study: [`Study ${word} materials`, `Practice ${word} exercises`, `Review ${word} notes`],
            default: [`Handle ${word} task`, `Complete ${word}`, `Work on ${word}`]
        };
        
        const category = this.extractCategory(word);
        const categoryTemplates = templates[category] || templates.default;
        
        return categoryTemplates[Math.floor(Math.random() * categoryTemplates.length)];
    }
    
    generateFollowUpTasks(task) {
        const suggestions = [];
        const text = task.text.toLowerCase();
        
        // Common follow-up patterns
        const followUpPatterns = {
            'buy': ['Use purchased items', 'Return receipt', 'Check warranty'],
            'meeting': ['Send follow-up email', 'Update notes', 'Schedule next meeting'],
            'call': ['Send summary email', 'Schedule follow-up', 'Update contact info'],
            'read': ['Take notes', 'Discuss with others', 'Apply learnings'],
            'exercise': ['Track progress', 'Plan next workout', 'Rest and recover'],
            'clean': ['Organize items', 'Maintain cleanliness', 'Schedule next cleaning']
        };
        
        Object.entries(followUpPatterns).forEach(([keyword, followUps]) => {
            if (text.includes(keyword)) {
                followUps.forEach(followUp => {
                    suggestions.push({
                        text: followUp,
                        type: 'follow-up',
                        confidence: 0.5,
                        reason: `Follow-up to "${task.text}"`
                    });
                });
            }
        });
        
        return suggestions.slice(0, 2); // Limit follow-ups
    }
    
    getRecurringSuggestions() {
        const suggestions = [];
        const now = new Date();
        const dayOfWeek = now.getDay();
        const dayOfMonth = now.getDate();
        
        // Weekly recurring suggestions
        if (dayOfWeek === 1) { // Monday
            suggestions.push({
                text: "Plan weekly goals",
                type: 'recurring',
                confidence: 0.6,
                reason: "Weekly planning helps productivity"
            });
        }
        
        if (dayOfWeek === 5) { // Friday
            suggestions.push({
                text: "Weekly review and cleanup",
                type: 'recurring',
                confidence: 0.5,
                reason: "End week with organization"
            });
        }
        
        // Monthly recurring suggestions
        if (dayOfMonth === 1) {
            suggestions.push({
                text: "Set monthly objectives",
                type: 'recurring',
                confidence: 0.7,
                reason: "Monthly goal setting"
            });
        }
        
        return suggestions;
    }
    
    // Public API
    getSuggestions() {
        if (this.suggestions.length === 0) {
            this.generateSuggestions();
        }
        return this.suggestions;
    }
    
    addSuggestionToTasks(suggestion) {
        const taskManager = this.taskManager || window.taskManager;
        const app = this.app || window.app;
        
        if (taskManager && taskManager.addTask) {
            const success = taskManager.addTask(suggestion.text, 'medium', suggestion.type);
            
            if (success) {
                // Remove from suggestions
                this.suggestions = this.suggestions.filter(s => s.text !== suggestion.text);
                
                if (app && app.updateUI) {
                    app.updateUI();
                }
                
                return true;
            }
        } else if (app && app.addTask) {
            // Fallback: use app's addTask method
            const taskInput = document.getElementById('task-input');
            const prioritySelect = document.getElementById('priority-select');
            const categoryInput = document.getElementById('category-input');
            
            if (taskInput) {
                taskInput.value = suggestion.text;
                if (prioritySelect) prioritySelect.value = 'medium';
                if (categoryInput) categoryInput.value = suggestion.type || 'General';
                
                app.addTask();
                
                // Remove from suggestions
                this.suggestions = this.suggestions.filter(s => s.text !== suggestion.text);
                return true;
            }
        }
        
        return false;
    }
    
    dismissSuggestion(suggestion) {
        this.suggestions = this.suggestions.filter(s => s.text !== suggestion.text);
    }
    
    toggle() {
        this.learningEnabled = !this.learningEnabled;
    }
    
    reset() {
        this.patterns = {
            timePatterns: {},
            categoryPatterns: {},
            completionTimes: {},
            wordFrequency: {},
            userBehavior: {}
        };
        this.suggestions = [];
        localStorage.removeItem('taskAI-patterns');
    }
}

// Suggestion Engine Helper Class
class SuggestionEngine {
    constructor(patterns) {
        this.patterns = patterns;
    }
    
    // Advanced pattern matching and suggestion generation
    generateContextualSuggestions(context) {
        // This could be expanded with more sophisticated ML algorithms
        // For now, uses rule-based pattern matching
        return [];
    }
}

// Initialize AI system
let taskAI = null;

// Make globally accessible for debugging
window.TaskAI = TaskAI;

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TaskAI, SuggestionEngine };
}