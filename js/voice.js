// Voice Recognition Manager
class VoiceManager {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.isSupported = this.checkSupport();
        this.commands = new Map();
        this.lastResult = '';
        this.confidence = 0;
        
        if (this.isSupported) {
            this.initializeRecognition();
            this.setupCommands();
        }
    }
    
    checkSupport() {
        return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
    }
    
    initializeRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        // Configuration
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';
        this.recognition.maxAlternatives = 3;
        
        // Event listeners
        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateVoiceButton(true);
            console.log('🎤 Voice recognition started');
            
            if (this.app) {
                this.app.showInfo('🎤 Listening... Speak now!');
            } else {
                Utils.showToast('🎤 Listening... Speak now!', 'info');
            }
        };
        
        this.recognition.onend = () => {
            this.isListening = false;
            this.updateVoiceButton(false);
            console.log('🎤 Voice recognition ended');
        };
        
        this.recognition.onresult = (event) => {
            this.handleResult(event);
        };
        
        this.recognition.onerror = (event) => {
            this.handleError(event);
        };
        
        this.recognition.onnomatch = () => {
            console.log('🎤 No speech recognized');
            if (this.app) {
                this.app.showError('❌ No speech recognized. Please try again.');
            } else {
                Utils.showToast('❌ No speech recognized. Please try again.', 'warning');
            }
        };
    }
    
    setupCommands() {
        // Task creation commands
        this.commands.set('add task', (text) => this.addTask(text));
        this.commands.set('create task', (text) => this.addTask(text));
        this.commands.set('new task', (text) => this.addTask(text));
        this.commands.set('add', (text) => this.addTask(text));
        
        // Task management commands
        this.commands.set('delete task', (text) => this.deleteTask(text));
        this.commands.set('remove task', (text) => this.deleteTask(text));
        this.commands.set('complete task', (text) => this.completeTask(text));
        this.commands.set('mark complete', (text) => this.completeTask(text));
        this.commands.set('finish task', (text) => this.completeTask(text));
        
        // Filter commands
        this.commands.set('show all tasks', () => this.filterTasks('all'));
        this.commands.set('show completed tasks', () => this.filterTasks('completed'));
        this.commands.set('show pending tasks', () => this.filterTasks('pending'));
        this.commands.set('show high priority', () => this.filterTasks('high'));
        
        // Theme commands
        this.commands.set('change theme', (text) => this.changeTheme(text));
        this.commands.set('switch theme', (text) => this.changeTheme(text));
        
        // Navigation commands
        this.commands.set('clear completed', () => this.clearCompleted());
        this.commands.set('export tasks', () => this.exportTasks());
        
        // Help command
        this.commands.set('help', () => this.showHelp());
        this.commands.set('what can I say', () => this.showHelp());
        this.commands.set('voice commands', () => this.showHelp());
    }
    
    handleResult(event) {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            
            if (event.results[i].isFinal) {
                finalTranscript += transcript;
                this.confidence = event.results[i][0].confidence;
            } else {
                interimTranscript += transcript;
            }
        }
        
        // Show interim results
        if (interimTranscript) {
            this.showInterimResult(interimTranscript);
        }
        
        // Process final result
        if (finalTranscript) {
            this.lastResult = finalTranscript.trim().toLowerCase();
            this.processCommand(this.lastResult);
        }
    }
    
    handleError(event) {
        this.isListening = false;
        this.updateVoiceButton(false);
        
        let errorMessage = '❌ Voice recognition error: ';
        
        switch (event.error) {
            case 'no-speech':
                errorMessage += 'No speech detected. Please try again.';
                break;
            case 'audio-capture':
                errorMessage += 'Microphone not accessible.';
                break;
            case 'not-allowed':
                errorMessage += 'Microphone permission denied.';
                break;
            case 'network':
                errorMessage += 'Network error occurred.';
                break;
            case 'aborted':
                errorMessage += 'Speech recognition aborted.';
                break;
            default:
                errorMessage += event.error;
        }
        
        Utils.showToast(errorMessage, 'error');
    }
    
    processCommand(text) {
        console.log('Processing voice command:', text);
        
        // Check for direct commands
        for (let [command, handler] of this.commands) {
            if (text.startsWith(command)) {
                const remaining = text.substring(command.length).trim();
                handler(remaining);
                return;
            }
        }
        
        // If no command found, treat as task addition
        if (text.length > 0) {
            this.addTask(text);
        }
    }
    
    // Initialize with app reference
    initialize(app) {
        this.app = app;
        console.log('Voice manager initialized with app reference');
        
        // Test browser support
        if (!this.isSupported) {
            console.warn('❌ Voice recognition not supported in this browser');
            if (app) {
                app.showError('Voice recognition not supported in this browser');
            }
        } else {
            console.log('✅ Voice recognition is supported');
            if (app) {
                app.showInfo('Voice recognition ready! Click the microphone or press Ctrl+K');
            }
        }
    }
    
    // Test voice functionality
    test() {
        console.log('Testing voice functionality...');
        console.log('- Supported:', this.isSupported);
        console.log('- Recognition object:', this.recognition);
        console.log('- Listening:', this.isListening);
        
        if (!this.isSupported) {
            console.error('Voice recognition not supported');
            return false;
        }
        
        try {
            this.start();
            return true;
        } catch (error) {
            console.error('Voice test failed:', error);
            return false;
        }
    }
    
    // Toggle listening state
    toggle() {
        if (this.isListening) {
            this.stop();
        } else {
            this.start();
        }
    }
    
    // Alias methods for compatibility
    startListening() {
        return this.start();
    }
    
    stopListening() {
        return this.stop();
    }
    
    addTask(text) {
        if (!text || text.trim().length === 0) {
            if (this.app) {
                this.app.showError('❌ Please specify a task to add.');
            } else {
                Utils.showToast('❌ Please specify a task to add.', 'warning');
            }
            return;
        }
        
        // Clean up the text
        text = this.cleanTaskText(text);
        
        // Extract priority from voice input
        let priority = 'medium';
        let taskText = text;
        
        if (text.includes('high priority') || text.includes('urgent') || text.includes('important')) {
            priority = 'high';
            taskText = text.replace(/(high priority|urgent|important)/gi, '').trim();
        } else if (text.includes('low priority')) {
            priority = 'low';
            taskText = text.replace(/low priority/gi, '').trim();
        }
        
        // Extract category from voice input
        let category = 'personal';
        const categoryMap = {
            'work': ['work', 'job', 'office', 'meeting', 'business'],
            'health': ['health', 'exercise', 'gym', 'workout', 'doctor'],
            'shopping': ['shopping', 'buy', 'purchase', 'store', 'grocery'],
            'study': ['study', 'learn', 'homework', 'research', 'education']
        };
        
        for (let [cat, keywords] of Object.entries(categoryMap)) {
            if (keywords.some(keyword => taskText.toLowerCase().includes(keyword))) {
                category = cat;
                break;
            }
        }
        
        // Set the task input and trigger add
        const taskInput = document.getElementById('task-input');
        const prioritySelect = document.getElementById('priority-select');
        const categoryInput = document.getElementById('category-input');
        
        if (taskInput) {
            taskInput.value = taskText;
            
            if (prioritySelect) prioritySelect.value = priority;
            if (categoryInput) categoryInput.value = category;
            
            // Trigger the add task function using the app instance
            if (this.app && this.app.addTask) {
                this.app.addTask();
                this.app.showSuccess(`✅ Added task: "${taskText}"`);
            } else if (window.app && window.app.addTask) {
                window.app.addTask();
                window.app.showSuccess(`✅ Added task: "${taskText}"`);
            } else {
                // Fallback
                Utils.showToast(`✅ Added task: "${taskText}"`, 'success');
            }
        } else {
            if (this.app) {
                this.app.showError('❌ Could not find task input field.');
            } else {
                Utils.showToast('❌ Could not find task input field.', 'error');
            }
        }
    }
    
    deleteTask(text) {
        if (!text || text.trim().length === 0) {
            if (this.app) {
                this.app.showError('❌ Please specify which task to delete.');
            } else {
                Utils.showToast('❌ Please specify which task to delete.', 'warning');
            }
            return;
        }
        
        const app = this.app || window.app;
        if (app && app.deleteTaskByText) {
            const deleted = app.deleteTaskByText(text);
            if (deleted) {
                app.showSuccess(`🗑️ Deleted task containing: "${text}"`);
            } else {
                app.showError(`❌ No task found containing: "${text}"`);
            }
        } else {
            Utils.showToast('❌ App not available for task deletion.', 'error');
        }
    }
    
    completeTask(text) {
        if (!text || text.trim().length === 0) {
            if (this.app) {
                this.app.showError('❌ Please specify which task to complete.');
            } else {
                Utils.showToast('❌ Please specify which task to complete.', 'warning');
            }
            return;
        }
        
        const app = this.app || window.app;
        if (app && app.completeTaskByText) {
            const completed = app.completeTaskByText(text);
            if (completed) {
                app.showSuccess(`✅ Completed task containing: "${text}"`);
            } else {
                app.showError(`❌ No pending task found containing: "${text}"`);
            }
        } else {
            Utils.showToast('❌ App not available for task completion.', 'error');
        }
    }
    
    filterTasks(filter) {
        if (window.app && window.app.setFilter) {
            window.app.setFilter(filter);
            Utils.showToast(`📋 Showing ${filter} tasks`, 'info');
        }
    }
    
    changeTheme(text) {
        const themeMap = {
            'neon': ['neon', 'tech', 'cyberpunk'],
            'ocean': ['ocean', 'blue', 'water'],
            'sunset': ['sunset', 'orange', 'warm'],
            'forest': ['forest', 'green', 'nature'],
            'dark': ['dark', 'night', 'black'],
            'light': ['light', 'white', 'bright']
        };
        
        for (let [theme, keywords] of Object.entries(themeMap)) {
            if (keywords.some(keyword => text.includes(keyword))) {
                if (window.app && window.app.setTheme) {
                    window.app.setTheme(theme);
                    Utils.showToast(`🎨 Changed theme to ${theme}`, 'success');
                }
                return;
            }
        }
        
        Utils.showToast('❌ Theme not recognized. Try: neon, ocean, sunset, forest, dark, or light.', 'warning');
    }
    
    clearCompleted() {
        if (window.app && window.app.clearCompleted) {
            window.app.clearCompleted();
            Utils.showToast('🗑️ Cleared completed tasks', 'success');
        }
    }
    
    exportTasks() {
        if (window.app && window.app.exportTasks) {
            window.app.exportTasks();
            Utils.showToast('📥 Exporting tasks...', 'info');
        }
    }
    
    showHelp() {
        const helpText = `
🎤 Voice Commands Help:

📝 Task Management:
• "Add task [description]" - Create new task
• "Delete task [keywords]" - Delete matching task
• "Complete task [keywords]" - Mark task as done

🔍 Filtering:
• "Show all tasks" - Display all tasks
• "Show completed tasks" - Show finished tasks
• "Show pending tasks" - Show unfinished tasks
• "Show high priority" - Show urgent tasks

🎨 Themes:
• "Change theme [color]" - Switch themes
• Available: neon, ocean, sunset, forest, dark, light

🛠️ Actions:
• "Clear completed" - Remove finished tasks
• "Export tasks" - Download task list
• "Help" - Show this guide

💡 Tips:
• Speak clearly and at normal pace
• Add priority: "Add urgent task call client"
• Add category: "Add work task finish report"
        `.trim();
        
        // Show help in a modal or toast
        this.showHelpModal(helpText);
    }
    
    showHelpModal(helpText) {
        // Create help modal
        const modal = document.createElement('div');
        modal.className = 'modal show';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>🎤 Voice Commands</h3>
                    <button class="close-btn" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <pre style="white-space: pre-wrap; font-family: inherit; font-size: 14px; line-height: 1.6;">${helpText}</pre>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 10000);
    }
    
    cleanTaskText(text) {
        // Remove common voice recognition artifacts
        return text
            .replace(/\b(please|can you|could you|would you|add|create|new task|task)\b/gi, '')
            .replace(/\s+/g, ' ')
            .trim();
    }
    
    showInterimResult(text) {
        // Show interim results in the task input (optional)
        const taskInput = document.getElementById('task-input');
        if (taskInput) {
            taskInput.placeholder = `🎤 Listening: "${text}"...`;
        }
    }
    
    updateVoiceButton(listening) {
        const voiceBtn = document.getElementById('voice-btn');
        if (voiceBtn) {
            if (listening) {
                voiceBtn.classList.add('listening');
                voiceBtn.innerHTML = '<i class="fas fa-microphone-slash"></i>';
                voiceBtn.title = 'Stop Listening';
            } else {
                voiceBtn.classList.remove('listening');
                voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
                voiceBtn.title = 'Voice Input';
                
                // Reset placeholder
                const taskInput = document.getElementById('task-input');
                if (taskInput) {
                    taskInput.placeholder = 'What needs to be done? (or click the mic to speak)';
                }
            }
        }
    }
    
    start() {
        if (!this.isSupported) {
            Utils.showToast('❌ Voice recognition not supported in this browser.', 'error');
            return false;
        }
        
        if (this.isListening) {
            this.stop();
            return false;
        }
        
        try {
            this.recognition.start();
            return true;
        } catch (error) {
            console.error('Error starting voice recognition:', error);
            Utils.showToast('❌ Failed to start voice recognition.', 'error');
            return false;
        }
    }
    
    stop() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }
    
    // Request microphone permission
    async requestPermission() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop());
            return true;
        } catch (error) {
            console.error('Microphone permission denied:', error);
            Utils.showToast('❌ Microphone permission required for voice commands.', 'error');
            return false;
        }
    }
    
    // Get supported languages
    getSupportedLanguages() {
        // Common supported languages for Web Speech API
        return [
            { code: 'en-US', name: 'English (US)' },
            { code: 'en-GB', name: 'English (UK)' },
            { code: 'es-ES', name: 'Spanish' },
            { code: 'fr-FR', name: 'French' },
            { code: 'de-DE', name: 'German' },
            { code: 'it-IT', name: 'Italian' },
            { code: 'pt-BR', name: 'Portuguese (Brazil)' },
            { code: 'ru-RU', name: 'Russian' },
            { code: 'ja-JP', name: 'Japanese' },
            { code: 'ko-KR', name: 'Korean' },
            { code: 'zh-CN', name: 'Chinese (Simplified)' }
        ];
    }
    
    // Set language
    setLanguage(langCode) {
        if (this.recognition) {
            this.recognition.lang = langCode;
            Utils.showToast(`🌐 Voice language set to ${langCode}`, 'info');
        }
    }
    
    // Get recognition stats
    getStats() {
        return {
            isSupported: this.isSupported,
            isListening: this.isListening,
            lastResult: this.lastResult,
            confidence: this.confidence,
            language: this.recognition ? this.recognition.lang : null
        };
    }
}

// Create global voice manager instance
const voice = new VoiceManager();

// Make it globally accessible for debugging
window.voice = voice;

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VoiceManager;
}