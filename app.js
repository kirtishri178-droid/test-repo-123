const STORAGE_KEY = 'todos';

let todos = loadTodos();
let currentFilter = 'all';

function loadTodos() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function render() {
  const list = document.getElementById('todo-list');
  const filtered = todos.filter(todo => {
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true;
  });

  list.innerHTML = '';

  if (filtered.length === 0) {
    list.innerHTML = '<div class="empty-state">No todos yet</div>';
    return;
  }

  filtered.forEach(todo => {
    const item = document.createElement('div');
    item.className = 'todo-item' + (todo.completed ? ' completed' : '');
    item.innerHTML = `
      <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <button class="delete-btn">&times;</button>
    `;

    item.querySelector('.todo-checkbox').addEventListener('change', () => {
      todo.completed = !todo.completed;
      saveTodos();
      render();
    });

    item.querySelector('.delete-btn').addEventListener('click', () => {
      todos = todos.filter(t => t !== todo);
      saveTodos();
      render();
    });

    list.appendChild(item);
  });

  updateCount();
  updateFilterButtons();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function addTodo() {
  const input = document.getElementById('todo-input');
  const text = input.value.trim();
  if (!text) return;

  todos.push({ id: Date.now(), text, completed: false });
  saveTodos();
  input.value = '';
  render();
}

function updateCount() {
  const remaining = todos.filter(t => !t.completed).length;
  document.getElementById('item-count').textContent = `${remaining} item${remaining !== 1 ? 's' : ''} left`;
}

function updateFilterButtons() {
  document.querySelectorAll('.filter').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === currentFilter);
  });
}

document.getElementById('add-btn').addEventListener('click', addTodo);
document.getElementById('todo-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTodo();
});

document.querySelectorAll('.filter').forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    render();
  });
});

document.getElementById('clear-completed').addEventListener('click', () => {
  todos = todos.filter(t => !t.completed);
  saveTodos();
  render();
});

render();
