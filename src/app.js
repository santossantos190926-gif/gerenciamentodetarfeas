import "./style.css";

const STORAGE_KEY = "taskflow-tasks";

const form = document.querySelector('[data-cy="task-form"]');
const titleInput = document.querySelector('[data-cy="task-title"]');
const descriptionInput = document.querySelector('[data-cy="task-description"]');
const priorityInput = document.querySelector('[data-cy="task-priority"]');
const dueDateInput = document.querySelector('[data-cy="task-due-date"]');
const taskList = document.querySelector('[data-cy="task-list"]');
const searchInput = document.querySelector('[data-cy="search-input"]');
const titleError = document.querySelector('[data-cy="title-error"]');
const submitLabel = document.querySelector('[data-cy="submit-label"]');
const cancelEditButton = document.querySelector('[data-cy="cancel-edit"]');

let tasks = loadTasks();
let editingId = null;
let activeFilter = "all";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function formatDate(dateString) {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-");
  return `${day}/${month}/${year}`;
}

function priorityLabel(priority) {
  return ({ low: "Baixa", medium: "Média", high: "Alta" })[priority] || "Média";
}

function updateStats() {
  document.querySelector('[data-cy="stat-total"]').textContent = tasks.length;
  document.querySelector('[data-cy="stat-pending"]').textContent = tasks.filter(t => !t.completed).length;
  document.querySelector('[data-cy="stat-completed"]').textContent = tasks.filter(t => t.completed).length;
}

function getVisibleTasks() {
  const term = searchInput.value.trim().toLocaleLowerCase("pt-BR");
  return tasks.filter(task => {
    const matchesFilter = activeFilter === "all"
      || (activeFilter === "pending" && !task.completed)
      || (activeFilter === "completed" && task.completed);
    const matchesSearch = task.title.toLocaleLowerCase("pt-BR").includes(term);
    return matchesFilter && matchesSearch;
  });
}

function renderTasks() {
  const visibleTasks = getVisibleTasks();
  taskList.innerHTML = "";

  document.querySelector('[data-cy="visible-count"]').textContent =
    `${visibleTasks.length} ${visibleTasks.length === 1 ? "tarefa" : "tarefas"}`;

  if (visibleTasks.length === 0) {
    const message = searchInput.value.trim()
      ? "Nenhuma tarefa encontrada"
      : "Nenhuma tarefa por aqui";
    const detail = searchInput.value.trim()
      ? "Tente pesquisar por outro título."
      : "Adicione sua primeira tarefa para começar.";
    taskList.innerHTML = `<div class="empty-state" data-cy="empty-state">
      <span class="empty-icon">✦</span><strong>${message}</strong><p>${detail}</p>
    </div>`;
  } else {
    visibleTasks.forEach(task => {
      const article = document.createElement("article");
      article.className = `task-card ${task.completed ? "is-completed" : ""}`;
      article.dataset.cy = "task-card";
      article.dataset.taskId = task.id;
      article.innerHTML = `
        <button class="completion-button ${task.completed ? "checked" : ""}" type="button"
          data-action="toggle" data-id="${task.id}" data-cy="toggle-task"
          aria-label="${task.completed ? "Reabrir" : "Concluir"} tarefa">${task.completed ? "✓" : ""}</button>
        <div class="task-main">
          <div class="task-title-line">
            <h3 data-cy="task-name">${escapeHtml(task.title)}</h3>
            <span class="priority priority-${task.priority}">${priorityLabel(task.priority)}</span>
          </div>
          ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ""}
          <div class="task-meta">
            <span class="status ${task.completed ? "status-done" : "status-pending"}" data-cy="task-status">
              ${task.completed ? "Concluída" : "Pendente"}
            </span>
            ${task.dueDate ? `<span class="due-date">◷ ${formatDate(task.dueDate)}</span>` : ""}
          </div>
        </div>
        <div class="task-actions">
          <button type="button" class="icon-button" data-action="edit" data-id="${task.id}" data-cy="edit-task" aria-label="Editar tarefa" title="Editar">✎</button>
          <button type="button" class="icon-button delete-button" data-action="delete" data-id="${task.id}" data-cy="delete-task" aria-label="Excluir tarefa" title="Excluir">×</button>
        </div>`;
      taskList.appendChild(article);
    });
  }
  updateStats();
}

function resetForm() {
  form.reset();
  priorityInput.value = "medium";
  editingId = null;
  submitLabel.textContent = "Adicionar tarefa";
  cancelEditButton.classList.add("hidden");
  titleError.textContent = "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();

  if (!title) {
    titleError.textContent = "Informe um título válido para a tarefa.";
    titleInput.focus();
    return;
  }

  titleError.textContent = "";
  const taskData = {
    title,
    description: descriptionInput.value.trim(),
    priority: priorityInput.value,
    dueDate: dueDateInput.value
  };

  if (editingId) {
    tasks = tasks.map(task => task.id === editingId ? { ...task, ...taskData } : task);
  } else {
    tasks.push({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      ...taskData,
      completed: false,
      createdAt: new Date().toISOString()
    });
  }

  saveTasks();
  resetForm();
  renderTasks();
});

cancelEditButton.addEventListener("click", resetForm);

taskList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  const task = tasks.find(item => item.id === id);
  if (!task) return;

  if (action === "toggle") {
    task.completed = !task.completed;
  } else if (action === "delete") {
    tasks = tasks.filter(item => item.id !== id);
    if (editingId === id) resetForm();
  } else if (action === "edit") {
    editingId = id;
    titleInput.value = task.title;
    descriptionInput.value = task.description;
    priorityInput.value = task.priority;
    dueDateInput.value = task.dueDate;
    submitLabel.textContent = "Salvar alterações";
    cancelEditButton.classList.remove("hidden");
    titleError.textContent = "";
    titleInput.focus();
    form.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  saveTasks();
  renderTasks();
});

searchInput.addEventListener("input", renderTasks);

document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach(item => item.classList.toggle("active", item === button));
    const names = { all: "Todas", pending: "Pendentes", completed: "Concluídas" };
    document.querySelector('[data-cy="current-filter"]').textContent = names[activeFilter];
    document.querySelector("#list-heading").textContent =
      activeFilter === "all" ? "Todas as tarefas" :
      activeFilter === "pending" ? "Tarefas pendentes" : "Tarefas concluídas";
    renderTasks();
  });
});

const today = new Date();
document.querySelector("#today-label").textContent = today.toLocaleDateString("pt-BR", {
  day: "2-digit", month: "long", year: "numeric"
});

renderTasks();
