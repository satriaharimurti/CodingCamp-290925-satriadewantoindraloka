document.addEventListener("DOMContentLoaded", () => {
  const taskInput = document.getElementById("taskInput");
  const dateInput = document.getElementById("dateInput");
  const addBtn = document.getElementById("addBtn");
  const taskList = document.getElementById("taskList");
  const deleteAllBtn = document.getElementById("deleteAllBtn");
  const searchInput = document.getElementById("searchInput");
  const statusFilter = document.getElementById("statusFilter");

  const progressBar = document.getElementById("progressBar");
  const progressText = document.getElementById("progressText");
  const totalTasks = document.getElementById("totalTasks");
  const completedTasks = document.getElementById("completedTasks");
  const pendingTasks = document.getElementById("pendingTasks");

  const editModal = document.getElementById("editModal");
  const editTaskInput = document.getElementById("editTaskInput");
  const editDateInput = document.getElementById("editDateInput");
  const saveEditBtn = document.getElementById("saveEditBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");

  let todos = [];
  let editIndex = null;

  function renderTasks() {
    taskList.innerHTML = "";
    const filterText = searchInput.value.toLowerCase();
    const filterStatus = statusFilter.value;

    todos.forEach((todo, index) => {
      if (!todo.text.toLowerCase().includes(filterText)) return;
      if (filterStatus === "completed" && !todo.completed) return;
      if (filterStatus === "pending" && todo.completed) return;

      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${index + 1}</td>
        <td>${todo.text}</td>
        <td>${todo.date || "-"}</td>
        <td><input type="checkbox" class="checkbox" ${
          todo.completed ? "checked" : ""
        }></td>
        <td>
          <button class="btn btn-xs btn-warning edit">Edit</button>
          <button class="btn btn-xs btn-error delete">Delete</button>
          <button class="btn btn-xs btn-secondary subtask-btn">+ Subtask</button>
        </td>
      `;

      // toggle status
      row.querySelector("input").addEventListener("change", (e) => {
        todo.completed = e.target.checked;
        renderTasks();
      });

      // edit
      row.querySelector(".edit").addEventListener("click", () => {
        editIndex = index;
        editTaskInput.value = todo.text;
        editDateInput.value = todo.date;
        editModal.showModal();
      });

      // delete
      row.querySelector(".delete").addEventListener("click", () => {
        todos.splice(index, 1);
        renderTasks();
      });

      // add subtask
      row.querySelector(".subtask-btn").addEventListener("click", () => {
        const subtaskText = prompt("Enter subtask:");
        if (subtaskText) {
          todo.subtasks.push({ text: subtaskText, completed: false });
          renderTasks();
        }
      });

      taskList.appendChild(row);

      // render subtasks
      if (todo.subtasks.length > 0) {
        todo.subtasks.forEach((sub) => {
          const subRow = document.createElement("tr");
          subRow.innerHTML = `
            <td></td>
            <td class="text-sm pl-6">↳ ${sub.text}</td>
            <td></td>
            <td><input type="checkbox" class="checkbox" ${
              sub.completed ? "checked" : ""
            }></td>
            <td></td>
          `;
          subRow.querySelector("input").addEventListener("change", (e) => {
            sub.completed = e.target.checked;
            renderTasks();
          });
          taskList.appendChild(subRow);
        });
      }
    });

    updateStats();
  }

  function updateStats() {
    const total =
      todos.length + todos.reduce((a, t) => a + t.subtasks.length, 0);
    const completed =
      todos.filter((t) => t.completed).length +
      todos.reduce(
        (a, t) => a + t.subtasks.filter((s) => s.completed).length,
        0
      );
    const pending = total - completed;

    const percent = total ? Math.round((completed / total) * 100) : 0;
    progressBar.value = percent;
    progressText.textContent = `${percent}% Completed`;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;
  }

  // Add task
  addBtn.addEventListener("click", () => {
    const text = taskInput.value.trim();
    if (!text) return;
    todos.push({ text, date: dateInput.value, completed: false, subtasks: [] });
    taskInput.value = "";
    dateInput.value = "";
    renderTasks();
  });

  // Delete all
  deleteAllBtn.addEventListener("click", () => {
    todos = [];
    renderTasks();
  });

  searchInput.addEventListener("input", renderTasks);
  statusFilter.addEventListener("change", renderTasks);

  // Edit modal
  saveEditBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (editIndex !== null) {
      todos[editIndex].text = editTaskInput.value;
      todos[editIndex].date = editDateInput.value;
      editIndex = null;
      editModal.close();
      renderTasks();
    }
  });

  cancelEditBtn.addEventListener("click", (e) => {
    e.preventDefault();
    editModal.close();
  });

  // Theme switcher
  window.setTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
  };

  // Help
  window.showHelp = () => {
    document.getElementById("helpModal").showModal();
  };

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.key === "n") taskInput.focus();
    if (e.ctrlKey && e.key === "f") searchInput.focus();
    if (e.ctrlKey && e.key === "h")
      document.getElementById("helpModal").showModal();
  });
});
