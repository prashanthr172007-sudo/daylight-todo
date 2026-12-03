"use strict";

const STORAGE_KEY = "daylight.tasks.v1";
const today = new Date();
const todayISO = formatISODate(today);
const samples = [
  {
    id: "sample-1",
    title: "Plan the week ahead",
    description: "Take a few minutes to map out the important things.",
    dueDate: todayISO,
    priority: "high",
    completed: false,
    createdAt: "2026-01-01T09:00:00.000Z",
  },
  {
    id: "sample-2",
    title: "Read 10 pages of a book",
    description: "A little reading, a little more inspiration.",
    dueDate: todayISO,
    priority: "low",
    completed: false,
    createdAt: "2026-01-01T08:30:00.000Z",
  },
  {
    id: "sample-3",
    title: "Drink a glass of water",
    description: "Small habits make a big difference.",
    dueDate: "",
    priority: "medium",
    completed: true,
    createdAt: "2026-01-01T08:00:00.000Z",
  },
];

const filterNames = {
  all: "All tasks",
  today: "Today",
  upcoming: "Upcoming",
  completed: "Completed",
};

const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const taskDialog = document.querySelector("#task-dialog");
const taskForm = document.querySelector("#task-form");
const toast = document.querySelector("#toast");
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const quickAddForm = document.querySelector("#quick-add-form");
const quickAddTitle = document.querySelector("#quick-add-title");
let activeFilter = "all";
let editingId = null;
let toastTimer;
let tasks = loadTasks();

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
}).format(today);

function formatISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isTask(value) {
  return value !== null
    && typeof value === "object"
    && typeof value.id === "string"
    && typeof value.title === "string"
    && typeof value.description === "string"
    && (value.dueDate === "" || /^\d{4}-\d{2}-\d{2}$/.test(value.dueDate))
    && ["low", "medium", "high"].includes(value.priority)
    && typeof value.completed === "boolean"
    && typeof value.createdAt === "string";
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(samples));
      return [...samples];
    }

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.every(isTask)) {
      throw new Error("Saved tasks have an unexpected format.");
    }
    return parsed;
  } catch (error) {
    console.error("Could not load tasks from this browser.", error);
    showToast("Tasks couldn't be loaded from browser storage. Check browser storage settings.");
    return [...samples];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.error("Could not save tasks to this browser.", error);
    showToast("Your change is only in this page; browser storage is unavailable.");
    return false;
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3600);
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function formatTaskDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" })
    .format(new Date(year, month - 1, day));
}

function getVisibleTasks() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const filtered = tasks.filter((task) => {
    const matchesQuery = !query
      || task.title.toLocaleLowerCase().includes(query)
      || task.description.toLocaleLowerCase().includes(query);
    const matchesFilter = activeFilter === "all"
      || (activeFilter === "today" && !task.completed && task.dueDate === todayISO)
      || (activeFilter === "upcoming" && !task.completed && task.dueDate > todayISO)
      || (activeFilter === "completed" && task.completed);
    return matchesQuery && matchesFilter;
  });

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return filtered.sort((first, second) => {
    if (sortSelect.value === "priority") {
      return priorityOrder[first.priority] - priorityOrder[second.priority]
        || first.dueDate.localeCompare(second.dueDate);
    }
    if (sortSelect.value === "created") {
      return second.createdAt.localeCompare(first.createdAt);
    }
    return (first.dueDate || "9999-12-31").localeCompare(second.dueDate || "9999-12-31")
      || priorityOrder[first.priority] - priorityOrder[second.priority];
  });
}

function renderTask(task) {
  const dateClass = task.dueDate < todayISO ? " is-overdue" : task.dueDate === todayISO ? " is-today" : "";
  const dateLabel = task.dueDate === todayISO
    ? "Today"
    : task.dueDate < todayISO
      ? `Overdue · ${formatTaskDate(task.dueDate)}`
      : formatTaskDate(task.dueDate);
  const description = task.description
    ? `<p class="task-description">${escapeHTML(task.description)}</p>`
    : "";
  const date = task.dueDate
    ? `<span class="task-date${dateClass}">${escapeHTML(dateLabel)}</span>`
    : "";
  return `
    <article class="task-row${task.completed ? " is-complete" : ""}" data-task-id="${escapeHTML(task.id)}">
      <button class="task-check" type="button" data-action="toggle" aria-label="${task.completed ? "Mark incomplete" : "Mark complete"}: ${escapeHTML(task.title)}" aria-pressed="${task.completed}">${task.completed ? "✓" : ""}</button>
      <div class="task-details">
        <h3 class="task-title">${escapeHTML(task.title)}</h3>
        ${description}
      </div>
      <div class="task-meta">
        <span class="priority priority-${task.priority}">${task.priority} priority</span>
        ${date}
      </div>
      <div class="task-actions">
        <button class="icon-button" type="button" data-action="edit" aria-label="Edit ${escapeHTML(task.title)}">✎</button>
        <button class="icon-button delete-button" type="button" data-action="delete" aria-label="Delete ${escapeHTML(task.title)}">×</button>
      </div>
    </article>`;
}

function render() {
  const visibleTasks = getVisibleTasks();
  const completedCount = tasks.filter((task) => task.completed).length;
  const todayTasks = tasks.filter((task) => task.dueDate === todayISO);
  const todayCompleted = todayTasks.filter((task) => task.completed).length;
  const progress = todayTasks.length ? Math.round((todayCompleted / todayTasks.length) * 100) : 0;

  document.querySelector("#all-count").textContent = String(tasks.filter((task) => !task.completed).length);
  document.querySelector("#today-count").textContent = String(todayTasks.filter((task) => !task.completed).length);
  document.querySelector("#list-title").textContent = filterNames[activeFilter];
  document.querySelector("#visible-count").textContent = String(visibleTasks.length);
  document.querySelector("#progress-summary").textContent = `${todayCompleted} of ${todayTasks.length} tasks completed`;
  document.querySelector("#progress-message").textContent = todayTasks.length && progress === 100
    ? " — beautifully done!"
    : " — let’s make today count.";
  document.querySelector("#progress-percent").textContent = `${progress}%`;
  document.querySelector(".progress-fill").style.width = `${progress}%`;
  document.querySelector(".progress-track").setAttribute("aria-valuenow", String(progress));
  taskList.innerHTML = visibleTasks.map(renderTask).join("");
  taskList.hidden = visibleTasks.length === 0;
  emptyState.hidden = visibleTasks.length !== 0;

  const hasSearch = searchInput.value.trim().length > 0;
  document.querySelector("#empty-title").textContent = hasSearch ? "No tasks found." : "A fresh start.";
  document.querySelector("#empty-copy").textContent = hasSearch
    ? "Try another search or choose a different filter."
    : activeFilter === "completed"
      ? "Completed tasks will show up here."
      : activeFilter === "upcoming"
        ? "No upcoming tasks. Enjoy a little breathing room."
        : "Add a task to get your day moving.";
  document.querySelector("#empty-add").hidden = hasSearch || activeFilter === "completed" || activeFilter === "upcoming";
}

function setFilter(filter) {
  activeFilter = filter;
  document.querySelectorAll(".nav-link").forEach((button) => {
    const selected = button.dataset.filter === filter;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-current", selected ? "page" : "false");
  });
  render();
}

function openCreateDialog() {
  editingId = null;
  taskForm.reset();
  document.querySelector("#dialog-title").textContent = "Create a task";
  document.querySelector("#save-task").textContent = "Create task";
  taskDialog.showModal();
  document.querySelector("#task-title").focus();
}

function openEditDialog(task) {
  editingId = task.id;
  taskForm.elements.title.value = task.title;
  taskForm.elements.description.value = task.description;
  taskForm.elements.dueDate.value = task.dueDate;
  taskForm.elements.priority.value = task.priority;
  document.querySelector("#dialog-title").textContent = "Edit your task";
  document.querySelector("#save-task").textContent = "Save changes";
  taskDialog.showModal();
  document.querySelector("#task-title").focus();
}

function createTask(title, details = {}) {
  const task = {
    id: crypto.randomUUID(),
    title: title.trim(),
    description: details.description || "",
    dueDate: details.dueDate || "",
    priority: details.priority || "medium",
    completed: false,
    createdAt: new Date().toISOString(),
  };
  tasks.unshift(task);
  saveTasks();
  render();
  return task;
}

document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

document.querySelector("#open-task-form").addEventListener("click", openCreateDialog);
document.querySelector("#empty-add").addEventListener("click", openCreateDialog);
document.querySelector("#close-dialog").addEventListener("click", () => taskDialog.close());
document.querySelector("#cancel-dialog").addEventListener("click", () => taskDialog.close());
taskDialog.addEventListener("click", (event) => {
  if (event.target === taskDialog) taskDialog.close();
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!taskForm.reportValidity()) return;

  const details = {
    description: taskForm.elements.description.value.trim(),
    dueDate: taskForm.elements.dueDate.value,
    priority: taskForm.elements.priority.value,
  };

  if (editingId) {
    const task = tasks.find((item) => item.id === editingId);
    if (!task) {
      showToast("That task is no longer available. Refresh and try again.");
      taskDialog.close();
      return;
    }
    task.title = taskForm.elements.title.value.trim();
    task.description = details.description;
    task.dueDate = details.dueDate;
    task.priority = details.priority;
    saveTasks();
    showToast("Task updated.");
  } else {
    createTask(taskForm.elements.title.value, details);
    showToast("Task created. Nice work getting started!");
  }

  taskDialog.close();
  render();
});

quickAddForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!quickAddForm.reportValidity()) return;
  createTask(quickAddTitle.value);
  quickAddForm.reset();
  quickAddTitle.focus();
  showToast("Task added to your list.");
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const row = button.closest("[data-task-id]");
  const task = tasks.find((item) => item.id === row?.dataset.taskId);
  if (!task) return;

  if (button.dataset.action === "toggle") {
    task.completed = !task.completed;
    saveTasks();
    render();
    showToast(task.completed ? "One small win, checked off." : "Task moved back to your list.");
  } else if (button.dataset.action === "edit") {
    openEditDialog(task);
  } else if (button.dataset.action === "delete") {
    tasks = tasks.filter((item) => item.id !== task.id);
    saveTasks();
    render();
    showToast("Task deleted.");
  }
});

searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape" && taskDialog.open) taskDialog.close();
});

render();
