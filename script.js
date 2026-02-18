// Task Manager App
class TaskApp {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('flow-tasks')) || [];
        this.filter = 'all';
        this.editingId = null;
        
        this.init();
    }

    init() {
        this.cacheDOM();
        this.bindEvents();
        this.updateDate();
        this.checkFailedTasks();
        this.render();
    }

    cacheDOM() {
        this.taskInput = document.getElementById('taskInput');
        this.addBtn = document.getElementById('addBtn');
        this.taskList = document.getElementById('taskList');
        this.emptyState = document.getElementById('emptyState');
        this.progressCircle = document.getElementById('progressCircle');
        this.progressPercent = document.getElementById('progressPercent');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.bottomSheet = document.getElementById('bottomSheet');
        this.overlay = document.getElementById('overlay');
        this.editInput = document.getElementById('editInput');
        this.editDueDate = document.getElementById('editDueDate');
        this.editDesc = document.getElementById('editDesc');
        this.saveEditBtn = document.getElementById('saveEdit');
        this.cancelEditBtn = document.getElementById('cancelEdit');
        
        // New elements
        this.dueDate = document.getElementById('dueDate');
        this.descToggle = document.getElementById('descToggle');
        this.taskDesc = document.getElementById('taskDesc');
        
        // Menu elements
        this.menuBtn = document.getElementById('menuBtn');
        this.menuOverlay = document.getElementById('menuOverlay');
        this.sideMenu = document.getElementById('sideMenu');
        this.closeMenu = document.getElementById('closeMenu');
        this.clearCompletedBtn = document.getElementById('clearCompleted');
        this.exportTasksBtn = document.getElementById('exportTasks');
        this.importTasksBtn = document.getElementById('importTasks');
        this.aboutBtn = document.getElementById('aboutBtn');
    }

    bindEvents() {
        // Add task
        this.addBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.addTask();
        });
        
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.addTask();
            }
        });

        // Enable/disable add button
        this.taskInput.addEventListener('input', () => {
            const hasText = this.taskInput.value.trim().length > 0;
            this.addBtn.style.opacity = hasText ? '1' : '0.5';
            this.addBtn.style.pointerEvents = hasText ? 'auto' : 'none';
        });
        
        this.addBtn.style.opacity = '0.5';
        this.addBtn.style.pointerEvents = 'none';

        // Description toggle
        this.descToggle.addEventListener('click', () => {
            this.taskDesc.classList.toggle('hidden');
            this.descToggle.classList.toggle('active');
            this.descToggle.textContent = this.taskDesc.classList.contains('hidden') ? '+ Note' : '- Note';
        });

        // Filter tabs
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.filter = btn.dataset.filter;
                this.render();
            });
        });

        // Bottom sheet
        this.overlay.addEventListener('click', () => this.closeEdit());
        this.cancelEditBtn.addEventListener('click', () => this.closeEdit());
        this.saveEditBtn.addEventListener('click', () => this.saveEdit());
        this.editInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.saveEdit();
        });

        // Menu events
        this.menuBtn.addEventListener('click', () => this.openMenu());
        this.closeMenu.addEventListener('click', () => this.closeMenuFn());
        this.menuOverlay.addEventListener('click', () => this.closeMenuFn());
        
        this.clearCompletedBtn.addEventListener('click', () => {
            this.clearCompleted();
            this.closeMenuFn();
        });
        
        this.exportTasksBtn.addEventListener('click', () => {
            this.exportTasks();
            this.closeMenuFn();
        });
        
        this.importTasksBtn.addEventListener('click', () => {
            this.importTasks();
            this.closeMenuFn();
        });
        
        this.aboutBtn.addEventListener('click', () => {
            alert('Flow Tasks v1.0\nBuilt with ❤️\n\nA beautiful task manager for your daily flow.');
            this.closeMenuFn();
        });

        // Prevent zoom on double tap
        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = Date.now();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, false);
    }

    openMenu() {
        this.sideMenu.classList.add('open');
        this.menuOverlay.classList.add('open');
        this.menuBtn.classList.add('active');
    }

    closeMenuFn() {
        this.sideMenu.classList.remove('open');
        this.menuOverlay.classList.remove('open');
        this.menuBtn.classList.remove('active');
    }

    updateDate() {
        const date = new Date();
        const options = { weekday: 'long', month: 'short', day: 'numeric' };
        document.getElementById('currentDate').textContent = date.toLocaleDateString('en-US', options);
    }

    checkFailedTasks() {
        const now = Date.now();
        let changed = false;
        
        this.tasks.forEach(task => {
            if (!task.completed && task.dueDate && now > task.dueDate) {
                task.failed = true;
                changed = true;
            }
        });
        
        if (changed) this.saveTasks();
    }

    addTask() {
        const text = this.taskInput.value.trim();
        if (!text) return;

        const dueDateVal = this.dueDate.value;
        const desc = this.taskDesc.value.trim();
        
        const task = {
            id: Date.now(),
            text: text,
            completed: false,
            failed: false,
            createdAt: Date.now(),
            dueDate: dueDateVal ? new Date(dueDateVal).getTime() : null,
            description: desc || null
        };

        this.tasks.unshift(task);
        this.saveTasks();
        
        // Reset inputs
        this.taskInput.value = '';
        this.dueDate.value = '';
        this.taskDesc.value = '';
        this.taskDesc.classList.add('hidden');
        this.descToggle.classList.remove('active');
        this.descToggle.textContent = '+ Note';
        
        this.addBtn.style.opacity = '0.5';
        this.addBtn.style.pointerEvents = 'none';
        
        this.taskInput.focus();
        this.render();
        
        if (navigator.vibrate) navigator.vibrate(10);
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            if (task.completed) {
                task.failed = false;
            }
            this.saveTasks();
            this.render();
            if (navigator.vibrate) navigator.vibrate(20);
        }
    }

    deleteTask(id) {
        const item = document.querySelector(`[data-id="${id}"]`);
        if (item) {
            item.classList.add('removing');
            setTimeout(() => {
                this.tasks = this.tasks.filter(t => t.id !== id);
                this.saveTasks();
                this.render();
            }, 300);
        }
        if (navigator.vibrate) navigator.vibrate([30, 50, 30]);
    }

    openEdit(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            this.editingId = id;
            this.editInput.value = task.text;
            this.editDesc.value = task.description || '';
            
            if (task.dueDate) {
                const date = new Date(task.dueDate);
                const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
                this.editDueDate.value = local.toISOString().slice(0, 16);
            } else {
                this.editDueDate.value = '';
            }
            
            this.bottomSheet.classList.add('open');
            this.overlay.classList.add('open');
            setTimeout(() => this.editInput.focus(), 100);
        }
    }

    closeEdit() {
        this.bottomSheet.classList.remove('open');
        this.overlay.classList.remove('open');
        this.editingId = null;
    }

    saveEdit() {
        const text = this.editInput.value.trim();
        if (text && this.editingId) {
            const task = this.tasks.find(t => t.id === this.editingId);
            if (task) {
                task.text = text;
                task.description = this.editDesc.value.trim() || null;
                
                const dueVal = this.editDueDate.value;
                task.dueDate = dueVal ? new Date(dueVal).getTime() : null;
                
                // Recheck failed status
                if (task.dueDate && Date.now() > task.dueDate && !task.completed) {
                    task.failed = true;
                } else {
                    task.failed = false;
                }
                
                this.saveTasks();
                this.render();
            }
        }
        this.closeEdit();
    }

    clearCompleted() {
        const completed = this.tasks.filter(t => t.completed).length;
        if (completed === 0) {
            alert('No completed tasks to clear!');
            return;
        }
        
        if (confirm(`Delete ${completed} completed tasks?`)) {
            this.tasks = this.tasks.filter(t => !t.completed);
            this.saveTasks();
            this.render();
        }
    }

    exportTasks() {
        // Export as formatted text
        let text = 'FLOW TASKS EXPORT\n';
        text += '=================\n\n';
        text += `Exported: ${new Date().toLocaleString()}\n\n`;
        
        this.tasks.forEach((task, i) => {
            text += `[${i + 1}] ${task.text}\n`;
            text += `    Status: ${task.completed ? 'DONE' : task.failed ? 'FAILED' : 'ACTIVE'}\n`;
            text += `    Created: ${new Date(task.createdAt).toLocaleString()}\n`;
            if (task.dueDate) {
                text += `    Due: ${new Date(task.dueDate).toLocaleString()}\n`;
            }
            if (task.description) {
                text += `    Note: ${task.description}\n`;
            }
            text += '\n';
        });
        
        const blob = new Blob([text], {type: 'text/plain'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'flow-tasks.txt';
        a.click();
        URL.revokeObjectURL(url);
    }

    importTasks() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.txt';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file.name.endsWith('.txt')) {
                alert('Please select a .txt file');
                return;
            }
            
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const text = event.target.result;
                    const lines = text.split('\n').filter(l => l.trim());
                    
                    // Simple parser for task format
                    const imported = [];
                    let currentTask = null;
                    
                    lines.forEach(line => {
                        if (line.startsWith('[') && line.includes(']')) {
                            if (currentTask) imported.push(currentTask);
                            const text = line.substring(line.indexOf(']') + 1).trim();
                            currentTask = {
                                id: Date.now() + Math.random(),
                                text: text,
                                completed: false,
                                failed: false,
                                createdAt: Date.now(),
                                dueDate: null,
                                description: null
                            };
                        } else if (line.includes('Status: DONE')) {
                            if (currentTask) currentTask.completed = true;
                        } else if (line.includes('Due:')) {
                            const dateStr = line.split('Due:')[1].trim();
                            const date = new Date(dateStr);
                            if (!isNaN(date)) {
                                if (currentTask) currentTask.dueDate = date.getTime();
                            }
                        } else if (line.includes('Note:')) {
                            const note = line.split('Note:')[1].trim();
                            if (currentTask) currentTask.description = note;
                        }
                    });
                    
                    if (currentTask) imported.push(currentTask);
                    
                    if (imported.length > 0 && confirm(`Import ${imported.length} tasks? This will replace current tasks.`)) {
                        this.tasks = imported;
                        this.saveTasks();
                        this.checkFailedTasks();
                        this.render();
                    } else if (imported.length === 0) {
                        alert('No tasks found in file');
                    }
                } catch (err) {
                    alert('Error reading file: ' + err.message);
                }
            };
            reader.readAsText(file);
        };
        input.click();
    }

    getFilteredTasks() {
        this.checkFailedTasks();
        
        switch (this.filter) {
            case 'active': 
                return this.tasks.filter(t => !t.completed && !t.failed);
            case 'completed': 
                return this.tasks.filter(t => t.completed);
            case 'failed': 
                return this.tasks.filter(t => t.failed && !t.completed);
            default: 
                return this.tasks;
        }
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        // Less than 1 hour
        if (diff < 3600000) {
            const mins = Math.floor(diff / 60000);
            return mins < 1 ? 'Just now' : `${mins}m ago`;
        }
        // Less than 24 hours
        if (diff < 86400000) {
            return `${Math.floor(diff / 3600000)}h ago`;
        }
        // Less than 7 days
        if (diff < 604800000) {
            return `${Math.floor(diff / 86400000)}d ago`;
        }
        
        return date.toLocaleDateString();
    }

    formatDueDate(timestamp) {
        const date = new Date(timestamp);
        const now = Date.now();
        const diff = timestamp - now;
        
        // Overdue
        if (diff < 0) {
            return { text: 'OVERDUE', class: 'overdue' };
        }
        // Less than 1 hour
        if (diff < 3600000) {
            return { text: `${Math.floor(diff / 60000)}m left`, class: 'due-soon' };
        }
        // Less than 24 hours
        if (diff < 86400000) {
            return { text: `${Math.floor(diff / 3600000)}h left`, class: 'due-soon' };
        }
        
        return { text: date.toLocaleDateString(undefined, {month: 'short', day: 'numeric'}), class: '' };
    }

    updateProgress() {
        const total = this.tasks.filter(t => !t.failed).length;
        const completed = this.tasks.filter(t => t.completed).length;
        const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
        
        const circumference = 2 * Math.PI * 42;
        const offset = circumference - (percent / 100) * circumference;
        this.progressCircle.style.strokeDashoffset = offset;
        
        this.progressPercent.textContent = `${percent}%`;
        
        if (percent === 100) {
            this.progressCircle.style.stroke = '#10b981';
        } else {
            this.progressCircle.style.stroke = 'url(#gradient)';
        }
    }

    render() {
        const filtered = this.getFilteredTasks();
        
        this.taskList.innerHTML = '';
        
        if (filtered.length === 0) {
            this.emptyState.classList.add('visible');
            this.taskList.appendChild(this.emptyState);
        } else {
            this.emptyState.classList.remove('visible');
            
            filtered.forEach(task => {
                const el = document.createElement('div');
                el.innerHTML = this.createTaskHTML(task);
                const taskEl = el.firstElementChild;
                this.taskList.appendChild(taskEl);
                
                taskEl.querySelector('.checkbox').addEventListener('click', () => this.toggleTask(task.id));
                taskEl.querySelector('.task-text').addEventListener('click', () => this.toggleTask(task.id));
                taskEl.querySelector('.edit').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.openEdit(task.id);
                });
                taskEl.querySelector('.delete').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.deleteTask(task.id);
                });
            });
        }
        
        this.updateProgress();
    }

    createTaskHTML(task) {
        const timeCreated = this.formatTime(task.createdAt);
        const dueInfo = task.dueDate ? this.formatDueDate(task.dueDate) : null;
        
        let metaHTML = `<div class="task-meta">
            <span class="task-time">⏱️ ${timeCreated}</span>`;
        
        if (dueInfo) {
            metaHTML += `<span class="task-time ${dueInfo.class}">⏰ ${dueInfo.text}</span>`;
        }
        
        metaHTML += `</div>`;
        
        const descHTML = task.description ? 
            `<div class="task-desc-display">${this.escapeHtml(task.description)}</div>` : '';
        
        return `
            <li class="task-item ${task.completed ? 'completed' : ''} ${task.failed ? 'failed' : ''}" data-id="${task.id}">
                <div class="task-main">
                    <div class="checkbox">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    </div>
                    <span class="task-text">${this.escapeHtml(task.text)}</span>
                    <div class="task-actions">
                        <button class="action-btn edit" aria-label="Edit">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </button>
                        <button class="action-btn delete" aria-label="Delete">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                </div>
                ${metaHTML}
                ${descHTML}
            </li>
        `;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveTasks() {
        localStorage.setItem('flow-tasks', JSON.stringify(this.tasks));
    }
}

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new TaskApp());
} else {
    new TaskApp();
}
