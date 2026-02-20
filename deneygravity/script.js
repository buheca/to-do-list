document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const taskCountDisplay = document.getElementById('taskCount');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    const dateDisplay = document.getElementById('dateDisplay');

    // State array for tasks
    let tasks = [];
    let currentFilter = 'all';

    // Set today's date
    const setDate = () => {
        const options = { weekday: 'long', month: 'long', day: 'numeric' };
        const today = new Date();
        dateDisplay.textContent = `Bugün, ${today.toLocaleDateString('tr-TR', options)}`;
    };

    // Load tasks from Local Storage
    const loadTasks = () => {
        const savedTasks = localStorage.getItem('tasks');
        if (savedTasks) {
            tasks = JSON.parse(savedTasks);
        }
        renderTasks();
    };

    // Save tasks to Local Storage
    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        updateTaskCount();
    };

    // Add a new task
    const addTask = () => {
        const text = taskInput.value.trim();
        if (text === '') return;

        const newTask = {
            id: Date.now().toString(),
            text: text,
            completed: false
        };

        tasks.unshift(newTask); // Add to the beginning
        saveTasks();
        
        taskInput.value = '';
        currentFilter = 'all'; // Reset filter to show the new task
        updateFilterButtons();
        renderTasks();
    };

    // Toggle task completion status
    window.toggleTask = (id) => {
        tasks = tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveTasks();
        renderTasks();
    };

    // Delete a task
    window.deleteTask = (id) => {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    };

    // Filter tasks based on the current active filter
    const getFilteredTasks = () => {
        switch (currentFilter) {
            case 'active':
                return tasks.filter(task => !task.completed);
            case 'completed':
                return tasks.filter(task => task.completed);
            default:
                return tasks;
        }
    };

    // Update filter buttons styling
    const updateFilterButtons = () => {
        filterBtns.forEach(btn => {
            if(btn.dataset.filter === currentFilter) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    };

    // Clear all completed tasks
    const clearCompleted = () => {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    };

    // Update remaining active task count
    const updateTaskCount = () => {
        const activeCount = tasks.filter(task => !task.completed).length;
        taskCountDisplay.textContent = `${activeCount} görev kaldı`;
    };

    // Render tasks to the DOM
    const renderTasks = () => {
        const filteredTasks = getFilteredTasks();
        taskList.innerHTML = '';

        if (tasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <ion-icon name="clipboard-outline"></ion-icon>
                    <p>Henüz görev eklenmedi.</p>
                </div>
            `;
            updateTaskCount();
            return;
        }

        if (filteredTasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <ion-icon name="search-outline"></ion-icon>
                    <p>Bu filtrede görev bulunamadı.</p>
                </div>
            `;
            updateTaskCount();
            return;
        }

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <div class="checkbox" onclick="toggleTask('${task.id}')">
                    <ion-icon name="checkmark-outline"></ion-icon>
                </div>
                <span class="task-text">${escapeHTML(task.text)}</span>
                <button class="delete-btn" aria-label="Görevi Sil" onclick="deleteTask('${task.id}')">
                    <ion-icon name="trash-outline"></ion-icon>
                </button>
            `;
            
            taskList.appendChild(li);
        });

        updateTaskCount();
    };

    // Helper to prevent XSS
    const escapeHTML = (str) => {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    };

    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);
    
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.filter;
            updateFilterButtons();
            renderTasks();
        });
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    // Initial Setup
    setDate();
    loadTasks();
});
