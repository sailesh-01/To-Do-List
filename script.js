const DOM = {
    input: document.getElementById('taskInput'),
    addBtn: document.getElementById('addBtn'),
    taskList: document.getElementById('taskList'),
    filterBtns: document.querySelectorAll('.filter-btn'),
    clearAllBtn: document.getElementById('clearAllBtn'),
    progressBar: document.getElementById('progressBar'),
    progressText: document.getElementById('progressText'),
    dateHeader: document.getElementById('dateHeader'),
    emptyTpl: document.getElementById('emptyTpl'),
    countAll: document.getElementById('countAll'),
    countPending: document.getElementById('countPending'),
    countCompleted: document.getElementById('countCompleted')
};

let tasks = JSON.parse(localStorage.getItem('todoTaskArray')) || [];
let currentFilter = 'all';

function updateDateHeader() {
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    DOM.dateHeader.textContent = new Date().toLocaleDateString('en-US', options);
}

function saveTasks() {
    localStorage.setItem('todoTaskArray', JSON.stringify(tasks));
    updateUI();
}

function updateUI() {
    DOM.taskList.innerHTML = '';
    
    let filteredTasks = tasks;
    if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }
    
    filteredTasks.forEach(task => {
        const div = document.createElement('div');
        if (!task.completed) {
            div.className = 'group flex items-center gap-6 bg-surface-container-lowest p-6 rounded-xl hover:bg-surface-container-low transition-all cursor-pointer editorial-shadow animate-in';
        } else {
            div.className = 'group flex items-center gap-6 bg-surface-container-low/50 p-6 rounded-xl opacity-60 grayscale-[0.5] transition-all animate-in';
        }
        
        div.dataset.id = task.id;
        
        div.innerHTML = `
            <div class="relative flex items-center justify-center">
                <input class="peer appearance-none w-7 h-7 border-2 ${task.completed ? 'border-primary bg-primary' : 'border-outline-variant'} rounded-full transition-all cursor-pointer" type="checkbox" ${task.completed ? 'checked' : ''}/>
                <span class="material-symbols-outlined absolute text-surface text-lg ${task.completed ? 'opacity-100' : 'opacity-0'} peer-checked:opacity-100 pointer-events-none">check</span>
            </div>
            <div class="flex-grow">
                <p class="font-body text-lg font-medium text-on-surface ${task.completed ? 'line-through' : ''}">${escapeHTML(task.text)}</p>
            </div>
            <button class="opacity-0 group-hover:opacity-100 text-on-surface-variant hover:text-error transition-all p-2 btn-delete">
                <span class="material-symbols-outlined">delete</span>
            </button>
        `;
        
        // Listeners for this task item
        const checkbox = div.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => toggleTask(task.id));
        
        const delBtn = div.querySelector('.btn-delete');
        delBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // prevent triggering other clicks
            div.style.transform = 'scale(0.95)';
            div.style.opacity = '0';
            setTimeout(() => deleteTask(task.id), 200);
        });
        
        // Clicking anywhere on the row toggles task (Except delete button)
        div.addEventListener('click', (e) => {
            if(!e.target.closest('.btn-delete') && !e.target.closest('input[type="checkbox"]')) {
                 toggleTask(task.id);
            }
        });
        
        DOM.taskList.appendChild(div);
    });
    
    // Toggle Empty State
    if (filteredTasks.length === 0) {
        DOM.emptyTpl.classList.remove('hidden');
    } else {
        DOM.emptyTpl.classList.add('hidden');
    }
    
    updateStats();
}

function updateStats() {
    const total = tasks.length;
    const completedCount = tasks.filter(t => t.completed).length;
    const pendingCount = total - completedCount;
    
    DOM.countAll.textContent = total;
    DOM.countPending.textContent = pendingCount;
    DOM.countCompleted.textContent = completedCount;
    
    const progressPercent = total === 0 ? 0 : Math.round((completedCount / total) * 100);
    DOM.progressBar.style.width = `${progressPercent}%`;
    DOM.progressText.textContent = `${progressPercent}%`;
}


function addTask(text) {
    if (!text.trim()) return;
    const newTask = {
        id: Date.now().toString(),
        text: text.trim(),
        completed: false,
        createdAt: Date.now()
    };
    tasks.unshift(newTask); // Add to top
    DOM.input.value = '';
    saveTasks();
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
}

function clearAll() {
    if(tasks.length === 0) return;
    if(confirm('Are you sure you want to clear all tasks?')) {
        tasks = [];
        saveTasks();
    }
}

// Simple prevent XSS
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Event Listeners setup
DOM.addBtn.addEventListener('click', () => addTask(DOM.input.value));

DOM.input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addTask(DOM.input.value);
    }
});

DOM.clearAllBtn.addEventListener('click', clearAll);

DOM.filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Reset styles for all buttons
        DOM.filterBtns.forEach(f => {
            f.classList.remove('bg-primary', 'text-on-primary');
            f.classList.add('text-on-surface-variant');
            
            // Revert counts colors
            const countBadge = f.querySelector('.filter-count');
            countBadge.classList.replace('bg-on-primary/20', 'bg-surface-container-highest');
        });
        
        // Active styles
        btn.classList.add('bg-primary', 'text-on-primary');
        btn.classList.remove('text-on-surface-variant');
        
        const countBadge = btn.querySelector('.filter-count');
        countBadge.classList.replace('bg-surface-container-highest', 'bg-on-primary/20');
        
        currentFilter = btn.dataset.filter;
        updateUI();
    });
});

// Init
updateDateHeader();
updateUI();
