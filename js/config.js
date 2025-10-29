// Configuration and Constants
const CONFIG = {
    // App Settings
    APP_NAME: 'Smart To-Do List',
    VERSION: '1.0.0',
    
    // Storage Keys
    STORAGE_KEYS: {
        TASKS: 'smart-todo-tasks',
        SETTINGS: 'smart-todo-settings',
        ANALYTICS: 'smart-todo-analytics',
        THEME: 'smart-todo-theme'
    },
    
    // Default Settings
    DEFAULT_SETTINGS: {
        notifications: true,
        soundEffects: true,
        motivationalQuotes: true,
        autoSave: true,
        reminderTime: 30,
        theme: 'neon'
    },
    
    // Task Priorities
    PRIORITIES: {
        HIGH: 'high',
        MEDIUM: 'medium',
        LOW: 'low'
    },
    
    // Task Categories
    CATEGORIES: {
        PERSONAL: 'personal',
        WORK: 'work',
        HEALTH: 'health',
        SHOPPING: 'shopping',
        STUDY: 'study',
        OTHER: 'other'
    },
    
    // Filter Types
    FILTERS: {
        ALL: 'all',
        PENDING: 'pending',
        COMPLETED: 'completed',
        HIGH: 'high'
    },
    
    // Motivational Quotes
    QUOTES: [
        {
            text: "The secret of getting ahead is getting started.",
            author: "Mark Twain"
        },
        {
            text: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
            author: "Winston Churchill"
        },
        {
            text: "The only way to do great work is to love what you do.",
            author: "Steve Jobs"
        },
        {
            text: "Don't watch the clock; do what it does. Keep going.",
            author: "Sam Levenson"
        },
        {
            text: "The future depends on what you do today.",
            author: "Mahatma Gandhi"
        },
        {
            text: "Success is walking from failure to failure with no loss of enthusiasm.",
            author: "Winston Churchill"
        },
        {
            text: "The only impossible journey is the one you never begin.",
            author: "Tony Robbins"
        },
        {
            text: "In the middle of difficulty lies opportunity.",
            author: "Albert Einstein"
        },
        {
            text: "Believe you can and you're halfway there.",
            author: "Theodore Roosevelt"
        },
        {
            text: "It does not matter how slowly you go as long as you do not stop.",
            author: "Confucius"
        }
    ],
    
    // Sound Effects (Data URLs for small sounds)
    SOUNDS: {
        TASK_COMPLETE: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+LyvmoeGC6J1fdJivr',
        TASK_ADD: 'data:audio/wav;base64,UklGRigFAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQFAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj',
        BUTTON_CLICK: 'data:audio/wav;base64,UklGRjIFAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQ4FAAC',
        ERROR: 'data:audio/wav;base64,UklGRmQEAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAEAAC'
    },
    
    // API URLs
    API_URLS: {
        QUOTE_API: 'https://api.quotegarden.io/api/v3/quotes/random',
        FALLBACK_QUOTE_API: 'https://zenquotes.io/api/random'
    },
    
    // Date/Time Formats
    DATE_FORMATS: {
        DISPLAY: 'MMM DD, YYYY',
        INPUT: 'YYYY-MM-DDTHH:mm',
        STORAGE: 'YYYY-MM-DD HH:mm:ss'
    },
    
    // Animation Durations
    ANIMATIONS: {
        FAST: 200,
        NORMAL: 300,
        SLOW: 500
    },
    
    // Drag and Drop
    DRAG_DROP: {
        MIME_TYPE: 'application/x-todo-item',
        DRAG_CLASS: 'dragging',
        DROP_ZONE_CLASS: 'drop-zone'
    }
};

// Task Class
class Task {
    constructor(data = {}) {
        this.id = data.id || this.generateId();
        this.text = data.text || '';
        this.completed = data.completed || false;
        this.priority = data.priority || CONFIG.PRIORITIES.MEDIUM;
        this.category = data.category || CONFIG.CATEGORIES.PERSONAL;
        this.dueDate = data.dueDate || null;
        this.createdAt = data.createdAt || new Date().toISOString();
        this.completedAt = data.completedAt || null;
        this.order = data.order || 0;
        this.tags = data.tags || [];
        this.reminder = data.reminder || null;
        this.notes = data.notes || '';
    }
    
    generateId() {
        return 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    toggle() {
        this.completed = !this.completed;
        this.completedAt = this.completed ? new Date().toISOString() : null;
    }
    
    isOverdue() {
        if (!this.dueDate || this.completed) return false;
        return new Date(this.dueDate) < new Date();
    }
    
    isDueToday() {
        if (!this.dueDate || this.completed) return false;
        const today = new Date();
        const dueDate = new Date(this.dueDate);
        return today.toDateString() === dueDate.toDateString();
    }
    
    getDaysUntilDue() {
        if (!this.dueDate) return null;
        const today = new Date();
        const dueDate = new Date(this.dueDate);
        const diffTime = dueDate - today;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    
    toJSON() {
        return {
            id: this.id,
            text: this.text,
            completed: this.completed,
            priority: this.priority,
            category: this.category,
            dueDate: this.dueDate,
            createdAt: this.createdAt,
            completedAt: this.completedAt,
            order: this.order,
            tags: this.tags,
            reminder: this.reminder,
            notes: this.notes
        };
    }
}

// Utility Functions
const Utils = {
    // Debounce function
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Throttle function
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // Format date
    formatDate(date, format = CONFIG.DATE_FORMATS.DISPLAY) {
        if (!date) return '';
        const d = new Date(date);
        if (isNaN(d)) return '';
        
        const options = {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        };
        
        return d.toLocaleDateString('en-US', options);
    },
    
    // Sanitize HTML
    sanitizeHTML(str) {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    },
    
    // Generate random ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    // Show loading
    showLoading() {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.classList.remove('hidden');
        }
    },
    
    // Hide loading
    hideLoading() {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.classList.add('hidden');
        }
    },
    
    // Show toast notification
    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--card-bg);
            color: var(--text-primary);
            padding: 12px 20px;
            border-radius: 8px;
            border: 1px solid var(--border-color);
            box-shadow: var(--box-shadow);
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        
        document.body.appendChild(toast);
        
        // Trigger animation
        setTimeout(() => {
            toast.style.transform = 'translateX(0)';
        }, 10);
        
        // Remove toast
        setTimeout(() => {
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, duration);
    },
    
    // Copy to clipboard
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showToast('Copied to clipboard!', 'success');
        } catch (err) {
            console.error('Failed to copy: ', err);
            this.showToast('Failed to copy to clipboard', 'error');
        }
    },
    
    // Download file
    downloadFile(content, filename, contentType = 'text/plain') {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },
    
    // Validate email
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },
    
    // Get relative time
    getRelativeTime(date) {
        const now = new Date();
        const past = new Date(date);
        const diffMs = now - past;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        
        if (diffMins < 1) return 'just now';
        if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
        if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
        if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
        
        return this.formatDate(date);
    }
};

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, Task, Utils };
}