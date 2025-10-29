// Task Manager
class TaskManager {
    constructor() {
        this.tasks = [];
        this.filteredTasks = [];
        this.currentFilter = 'all';
        this.searchQuery = '';
        this.sortBy = 'order';
        this.sortDirection = 'asc';
        this.draggedTask = null;
        
        this.loadTasks();
        this.setupEventListeners();
        this.initializeDragAndDrop();
    }
    
    loadTasks() {
        try {
            this.tasks = storage.loadTasks();
            this.updateOrder();
            this.filterAndSort();
            console.log(`Loaded ${this.tasks.length} tasks from storage`);
        } catch (error) {
            console.error('Error loading tasks:', error);
            this.tasks = [];
        }
    }
    
    saveTasks() {
        try {
            storage.saveTasks(this.tasks);
            return true;
        } catch (error) {
            console.error('Error saving tasks:', error);
            Utils.showToast('❌ Failed to save tasks', 'error');
            return false;
        }
    }
    
    setupEventListeners() {
        // Task input form
        const taskInput = document.getElementById('task-input');
        const addBtn = document.getElementById('add-task-btn');
        const voiceBtn = document.getElementById('voice-btn');
        
        if (addBtn) {
            addBtn.addEventListener('click', () => this.addTask());
        }
        
        if (taskInput) {
            taskInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addTask();
                }
            });
            
            // Auto-save draft
            taskInput.addEventListener('input', Utils.debounce(() => {
                this.saveDraft(taskInput.value);
            }, 500));
        }
        
        if (voiceBtn) {
            voiceBtn.addEventListener('click', () => {
                voice.start();
            });
        }
        
        // Search and filters
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.setSearch(e.target.value);
            }, 300));
        }
        
        // Filter buttons
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setFilter(btn.dataset.filter);
            });
        });
        
        // Action buttons
        const clearCompletedBtn = document.getElementById('clear-completed');
        const exportBtn = document.getElementById('export-tasks');
        
        if (clearCompletedBtn) {
            clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
        }
        
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportTasks());
        }
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }
    
    addTask() {
        const taskInput = document.getElementById('task-input');
        const prioritySelect = document.getElementById('task-priority');
        const categorySelect = document.getElementById('task-category');
        const dueDateInput = document.getElementById('task-due-date');
        
        if (!taskInput || !taskInput.value.trim()) {
            Utils.showToast('❌ Please enter a task', 'warning');
            taskInput?.focus();
            return;
        }
        
        const taskData = {
            text: taskInput.value.trim(),
            priority: prioritySelect?.value || 'medium',
            category: categorySelect?.value || 'personal',
            dueDate: dueDateInput?.value || null,
            order: this.getNextOrder()
        };
        
        const task = new Task(taskData);
        this.tasks.unshift(task); // Add to beginning
        
        // Clear inputs
        taskInput.value = '';
        dueDateInput.value = '';
        this.clearDraft();
        
        // Save and update
        this.saveTasks();
        this.filterAndSort();
        this.render();
        
        // Analytics and notifications
        analytics.trackTaskCreated(task);
        notifications.showTaskAdded(task);
        
        // Schedule reminder if due date is set
        if (task.dueDate) {
            notifications.scheduleReminder(task);
        }
        
        // Play sound
        this.playSound('TASK_ADD');
        
        Utils.showToast(`📝 Task added: "${task.text}"`, 'success');
        taskInput.focus();
        
        return task;
    }
    
    deleteTask(taskId) {
        const taskIndex = this.tasks.findIndex(task => task.id === taskId);
        if (taskIndex === -1) return false;
        
        const task = this.tasks[taskIndex];
        this.tasks.splice(taskIndex, 1);
        
        // Save and update
        this.saveTasks();
        this.filterAndSort();
        this.render();
        
        // Analytics and notifications
        analytics.trackTaskDeleted(task);
        notifications.cancelReminder(taskId);
        
        Utils.showToast(`🗑️ Task deleted: "${task.text}"`, 'info');
        return true;
    }
    
    toggleTask(taskId) {
        const task = this.tasks.find(task => task.id === taskId);
        if (!task) return false;
        
        const wasCompleted = task.completed;
        task.toggle();
        
        // Save and update
        this.saveTasks();
        this.filterAndSort();
        this.render();
        
        // Analytics and notifications
        if (task.completed && !wasCompleted) {
            analytics.trackTaskCompleted(task);
            notifications.showTaskCompleted(task);
            notifications.cancelReminder(taskId);
            this.playSound('TASK_COMPLETE');
        } else if (!task.completed && wasCompleted) {
            // Re-schedule reminder if uncompleted
            if (task.dueDate) {
                notifications.scheduleReminder(task);
            }
        }
        
        return true;
    }
    
    editTask(taskId, newData) {
        const task = this.tasks.find(task => task.id === taskId);
        if (!task) return false;
        
        const oldDueDate = task.dueDate;
        
        // Update task properties
        Object.assign(task, newData);
        
        // Handle due date changes
        if (oldDueDate !== task.dueDate) {
            notifications.cancelReminder(taskId);
            if (task.dueDate && !task.completed) {
                notifications.scheduleReminder(task);
            }
        }
        
        // Save and update
        this.saveTasks();
        this.filterAndSort();
        this.render();
        
        Utils.showToast(`✏️ Task updated: "${task.text}"`, 'success');
        return true;
    }
    
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update filter button states
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.filterAndSort();
        this.render();
    }
    
    setSearch(query) {
        this.searchQuery = query.toLowerCase();
        this.filterAndSort();
        this.render();
    }
    
    filterAndSort() {
        let filtered = [...this.tasks];
        
        // Apply filter
        switch (this.currentFilter) {
            case 'completed':
                filtered = filtered.filter(task => task.completed);
                break;
            case 'pending':
                filtered = filtered.filter(task => !task.completed);
                break;
            case 'high':
                filtered = filtered.filter(task => task.priority === 'high');
                break;
            case 'all':
            default:
                // No filter
                break;
        }
        
        // Apply search
        if (this.searchQuery) {
            filtered = filtered.filter(task => 
                task.text.toLowerCase().includes(this.searchQuery) ||
                task.category.toLowerCase().includes(this.searchQuery) ||
                task.priority.toLowerCase().includes(this.searchQuery)
            );
        }
        
        // Apply sort
        filtered.sort((a, b) => {
            let aValue, bValue;
            
            switch (this.sortBy) {
                case 'text':
                    aValue = a.text.toLowerCase();
                    bValue = b.text.toLowerCase();
                    break;
                case 'priority':
                    const priorityOrder = { high: 3, medium: 2, low: 1 };
                    aValue = priorityOrder[a.priority];
                    bValue = priorityOrder[b.priority];
                    break;
                case 'dueDate':
                    aValue = a.dueDate ? new Date(a.dueDate) : new Date('9999-12-31');
                    bValue = b.dueDate ? new Date(b.dueDate) : new Date('9999-12-31');
                    break;
                case 'category':
                    aValue = a.category;
                    bValue = b.category;
                    break;
                case 'created':
                    aValue = new Date(a.createdAt);
                    bValue = new Date(b.createdAt);
                    break;
                case 'order':
                default:
                    aValue = a.order || 0;
                    bValue = b.order || 0;
                    break;
            }
            
            const comparison = aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
            return this.sortDirection === 'asc' ? comparison : -comparison;
        });
        
        this.filteredTasks = filtered;
    }
    
    render() {
        const container = document.getElementById('tasks-container');
        const emptyState = document.getElementById('empty-state');
        
        if (!container) return;
        
        // Clear existing tasks (keep empty state)
        const taskElements = container.querySelectorAll('.task-item');
        taskElements.forEach(el => el.remove());
        
        if (this.filteredTasks.length === 0) {
            emptyState?.classList.remove('hidden');
            this.updateEmptyStateMessage();
        } else {
            emptyState?.classList.add('hidden');
            
            this.filteredTasks.forEach(task => {
                const taskElement = this.createTaskElement(task);
                container.appendChild(taskElement);
            });
        }
        
        // Update analytics display
        this.updateAnalyticsDisplay();
    }
    
    createTaskElement(task) {
        const div = document.createElement('div');
        div.className = `task-item ${task.completed ? 'completed' : ''}`;
        div.setAttribute('data-task-id', task.id);
        div.draggable = true;
        
        const priorityIcon = {
            high: '🔴',
            medium: '🟡',
            low: '🟢'
        };
        
        const categoryIcon = {
            personal: '👤',
            work: '💼',
            health: '🏃',
            shopping: '🛒',
            study: '📚',
            other: '📌'
        };
        
        let dueDateDisplay = '';
        if (task.dueDate) {
            const dueDate = new Date(task.dueDate);
            const now = new Date();
            
            if (task.isOverdue()) {
                dueDateDisplay = `<span class="task-due-date overdue">⚠️ Overdue</span>`;
            } else if (task.isDueToday()) {
                dueDateDisplay = `<span class="task-due-date today">📅 Due today</span>`;
            } else {
                dueDateDisplay = `<span class="task-due-date">📅 ${Utils.formatDate(dueDate)}</span>`;
            }
        }
        
        div.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <div class="task-content">
                <div class="task-text" contenteditable="false">${Utils.sanitizeHTML(task.text)}</div>
                <div class="task-meta">
                    <span class="task-priority ${task.priority}">${priorityIcon[task.priority]} ${task.priority}</span>
                    <span class="task-category">${categoryIcon[task.category]} ${task.category}</span>
                    ${dueDateDisplay}
                </div>
            </div>
            <div class="task-actions">
                <button class="task-btn edit" title="Edit Task">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="task-btn delete" title="Delete Task">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        // Event listeners
        const checkbox = div.querySelector('.task-checkbox');
        const editBtn = div.querySelector('.edit');
        const deleteBtn = div.querySelector('.delete');
        const taskText = div.querySelector('.task-text');
        
        checkbox.addEventListener('change', () => {
            this.toggleTask(task.id);
        });
        
        editBtn.addEventListener('click', () => {
            this.startEditTask(task.id, taskText);
        });
        
        deleteBtn.addEventListener('click', () => {
            this.confirmDelete(task.id);
        });
        
        // Double-click to edit
        taskText.addEventListener('dblclick', () => {
            this.startEditTask(task.id, taskText);
        });
        
        return div;
    }
    
    startEditTask(taskId, textElement) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        textElement.contentEditable = true;
        textElement.focus();
        
        // Select all text
        const range = document.createRange();
        range.selectNodeContents(textElement);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        
        const saveEdit = () => {
            const newText = textElement.textContent.trim();
            if (newText && newText !== task.text) {
                this.editTask(taskId, { text: newText });
            }
            textElement.contentEditable = false;
        };
        
        const cancelEdit = () => {
            textElement.textContent = task.text;
            textElement.contentEditable = false;
        };
        
        // Event handlers
        const keyHandler = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                saveEdit();
                cleanup();
            } else if (e.key === 'Escape') {
                cancelEdit();
                cleanup();
            }
        };
        
        const blurHandler = () => {
            saveEdit();
            cleanup();
        };
        
        const cleanup = () => {
            textElement.removeEventListener('keydown', keyHandler);
            textElement.removeEventListener('blur', blurHandler);
        };
        
        textElement.addEventListener('keydown', keyHandler);
        textElement.addEventListener('blur', blurHandler);
    }
    
    confirmDelete(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        if (confirm(`Are you sure you want to delete "${task.text}"?`)) {
            this.deleteTask(taskId);
        }
    }
    
    clearCompleted() {
        const completedTasks = this.tasks.filter(task => task.completed);
        if (completedTasks.length === 0) {
            Utils.showToast('No completed tasks to clear', 'info');
            return;
        }
        
        if (confirm(`Delete ${completedTasks.length} completed task${completedTasks.length !== 1 ? 's' : ''}?`)) {
            this.tasks = this.tasks.filter(task => !task.completed);
            this.saveTasks();
            this.filterAndSort();
            this.render();
            
            Utils.showToast(`🗑️ Cleared ${completedTasks.length} completed tasks`, 'success');
        }
    }
    
    exportTasks() {
        const data = {
            tasks: this.tasks.map(task => task.toJSON()),
            exportDate: new Date().toISOString(),
            totalTasks: this.tasks.length,
            completedTasks: this.tasks.filter(t => t.completed).length,
            categories: [...new Set(this.tasks.map(t => t.category))],
            priorities: [...new Set(this.tasks.map(t => t.priority))]
        };
        
        const jsonData = JSON.stringify(data, null, 2);
        const filename = `smart-todo-tasks-${new Date().toISOString().split('T')[0]}.json`;
        
        Utils.downloadFile(jsonData, filename, 'application/json');
        Utils.showToast('📥 Tasks exported successfully', 'success');
    }
    
    importTasks(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.tasks && Array.isArray(data.tasks)) {
                    const importedTasks = data.tasks.map(taskData => new Task(taskData));
                    this.tasks = [...this.tasks, ...importedTasks];
                    this.updateOrder();
                    this.saveTasks();
                    this.filterAndSort();
                    this.render();
                    
                    Utils.showToast(`📤 Imported ${importedTasks.length} tasks`, 'success');
                } else {
                    throw new Error('Invalid file format');
                }
            } catch (error) {
                console.error('Import error:', error);
                Utils.showToast('❌ Failed to import tasks', 'error');
            }
        };
        reader.readAsText(file);
    }
    
    initializeDragAndDrop() {
        const container = document.getElementById('tasks-container');
        if (!container) return;
        
        container.addEventListener('dragstart', (e) => {
            if (e.target.classList.contains('task-item')) {
                this.draggedTask = e.target;
                e.target.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/html', e.target.outerHTML);
            }
        });
        
        container.addEventListener('dragend', (e) => {
            if (e.target.classList.contains('task-item')) {
                e.target.classList.remove('dragging');
                this.draggedTask = null;
            }
        });
        
        container.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            
            const afterElement = this.getDragAfterElement(container, e.clientY);
            if (afterElement == null) {
                container.appendChild(this.draggedTask);
            } else {
                container.insertBefore(this.draggedTask, afterElement);
            }
        });
        
        container.addEventListener('drop', (e) => {
            e.preventDefault();
            this.updateTaskOrder();
        });
    }
    
    getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.task-item:not(.dragging)')];
        
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }
    
    updateTaskOrder() {
        const taskElements = document.querySelectorAll('.task-item');
        taskElements.forEach((element, index) => {
            const taskId = element.dataset.taskId;
            const task = this.tasks.find(t => t.id === taskId);
            if (task) {
                task.order = index;
            }
        });
        
        this.saveTasks();
        Utils.showToast('📋 Task order updated', 'info');
    }
    
    updateOrder() {
        this.tasks.forEach((task, index) => {
            if (task.order === undefined) {
                task.order = index;
            }
        });
    }
    
    getNextOrder() {
        return this.tasks.length > 0 ? Math.max(...this.tasks.map(t => t.order || 0)) + 1 : 0;
    }
    
    updateEmptyStateMessage() {
        const emptyState = document.getElementById('empty-state');
        if (!emptyState) return;
        
        const h3 = emptyState.querySelector('h3');
        const p = emptyState.querySelector('p');
        
        if (this.searchQuery) {
            h3.textContent = 'No matching tasks';
            p.textContent = `No tasks found for "${this.searchQuery}". Try a different search term.`;
        } else if (this.currentFilter !== 'all') {
            h3.textContent = `No ${this.currentFilter} tasks`;
            p.textContent = `You don't have any ${this.currentFilter} tasks yet.`;
        } else {
            h3.textContent = 'No tasks yet!';
            p.textContent = 'Add your first task above to get started.';
        }
    }
    
    updateAnalyticsDisplay() {
        const stats = analytics.getCurrentStats(this.tasks);
        
        // Update stat cards
        document.getElementById('total-tasks').textContent = stats.total;
        document.getElementById('completed-tasks').textContent = stats.completed;
        document.getElementById('pending-tasks').textContent = stats.pending;
        document.getElementById('completion-rate').textContent = `${stats.completionRate}%`;
    }
    
    handleKeyboardShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'n':
                    e.preventDefault();
                    document.getElementById('task-input')?.focus();
                    break;
                case 'f':
                    e.preventDefault();
                    document.getElementById('search-input')?.focus();
                    break;
                case 'e':
                    e.preventDefault();
                    this.exportTasks();
                    break;
                case 'd':
                    if (e.shiftKey) {
                        e.preventDefault();
                        this.clearCompleted();
                    }
                    break;
            }
        }
    }
    
    playSound(soundType) {
        const settings = storage.loadSettings();
        if (!settings.soundEffects) return;
        
        try {
            const audio = new Audio(CONFIG.SOUNDS[soundType]);
            audio.volume = 0.3;
            audio.play().catch(() => {
                // Ignore audio errors (user interaction required)
            });
        } catch (error) {
            // Audio not supported
        }
    }
    
    saveDraft(text) {
        storage.set('task_draft', text);
    }
    
    loadDraft() {
        return storage.get('task_draft', '');
    }
    
    clearDraft() {
        storage.remove('task_draft');
    }
    
    // Voice command helpers
    deleteTaskByText(searchText) {
        const task = this.tasks.find(t => 
            !t.completed && t.text.toLowerCase().includes(searchText.toLowerCase())
        );
        
        if (task) {
            this.deleteTask(task.id);
            return true;
        }
        return false;
    }
    
    completeTaskByText(searchText) {
        const task = this.tasks.find(t => 
            !t.completed && t.text.toLowerCase().includes(searchText.toLowerCase())
        );
        
        if (task) {
            this.toggleTask(task.id);
            return true;
        }
        return false;
    }
    
    // Statistics
    getTaskStats() {
        return {
            total: this.tasks.length,
            completed: this.tasks.filter(t => t.completed).length,
            pending: this.tasks.filter(t => !t.completed).length,
            overdue: this.tasks.filter(t => t.isOverdue()).length,
            dueToday: this.tasks.filter(t => t.isDueToday()).length,
            byPriority: {
                high: this.tasks.filter(t => t.priority === 'high').length,
                medium: this.tasks.filter(t => t.priority === 'medium').length,
                low: this.tasks.filter(t => t.priority === 'low').length
            },
            byCategory: this.tasks.reduce((acc, task) => {
                acc[task.category] = (acc[task.category] || 0) + 1;
                return acc;
            }, {})
        };
    }
}

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TaskManager;
}