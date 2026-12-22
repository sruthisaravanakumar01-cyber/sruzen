
const API = "https://sruzen.onrender.com/api/tasks";

const grid = document.getElementById("taskGrid");
const modal = document.getElementById("modalBackdrop");

let currentStatus = "";
let toastTimer;
let searchTimer;

// TODAY'S DATE
document.getElementById("today").textContent =
  new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });

// NOTIFICATION
function notify(message) {
  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

// API REQUEST FUNCTION - IMPROVED
async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  const text = await response.text();

  let result;

  try {
    result = JSON.parse(text);
  } catch {
    throw new Error(
      `Invalid server response. HTTP status: ${response.status}. Check the API URL and backend logs.`
    );
  }

  if (!response.ok) {
    throw new Error(
      result.message || `Request failed: ${response.status}`
    );
  }

  return result;
}

// HTML SECURITY
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

// LOAD TASKS
async function loadTasks() {
  const params = new URLSearchParams();

  if (currentStatus) {
    params.set("status", currentStatus);
  }

  const priority =
    document.getElementById("priorityFilter").value;

  if (priority) {
    params.set("priority", priority);
  }

  const search =
    document.getElementById("searchInput").value.trim();

  if (search) {
    params.set("search", search);
  }

  params.set(
    "sort",
    document.getElementById("sortSelect").value
  );

  try {
    const [taskResult, statsResult] = await Promise.all([
      request(`${API}?${params.toString()}`),
      request(`${API}/stats`)
    ]);

    renderTasks(taskResult.data);
    renderStats(statsResult.data);

  } catch (error) {
    console.error("Load tasks error:", error);

    grid.innerHTML = `
      <div class="empty">
        <span>!</span>
        <h3>Could not load tasks</h3>
        <p>${escapeHTML(error.message)}</p>
      </div>
    `;
  }
}

// DASHBOARD STATISTICS
function renderStats(s) {
  document.getElementById("totalStat").textContent =
    s.total ?? 0;

  document.getElementById("pendingStat").textContent =
    s.pending ?? 0;

  document.getElementById("progressStat").textContent =
    s.inProgress ?? 0;

  document.getElementById("doneStat").textContent =
    s.completed ?? 0;

  document.getElementById("navCount").textContent =
    s.total ?? 0;
}

// DISPLAY TASKS
function renderTasks(tasks) {
  if (!Array.isArray(tasks) || !tasks.length) {
    grid.innerHTML = `
      <div class="empty">
        <span>✧</span>
        <h3>Your canvas is clear</h3>
        <p>No matching tasks. Add a task or reset the filters.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = tasks.map(task => {
    const date = task.dueDate
      ? new Date(task.dueDate).toLocaleDateString(
          "en-IN",
          {
            day: "numeric",
            month: "short",
            year: "numeric"
          }
        )
      : "No due date";

    const priorityClass =
      (task.priority || "Medium").toLowerCase();

    return `
      <article class="task-card"
        style="--wash:${
          task.priority === "High"
            ? "#e9b1a5"
            : task.priority === "Low"
            ? "#b8d0bd"
            : "#e6c99d"
        }">

        <div class="task-head">
          <span class="pill ${escapeHTML(priorityClass)}">
            ${escapeHTML(task.priority)} PRIORITY
          </span>

          <button class="menu" aria-label="Task options">
            ✦
          </button>
        </div>

        <h3>${escapeHTML(task.title)}</h3>

        <p>
          ${escapeHTML(
            task.description ||
            "A fresh space for your next step."
          )}
        </p>

        <div class="task-meta">
          <span>◷ ${escapeHTML(date)}</span>
          <span>${escapeHTML(task.status)}</span>
        </div>

        <div class="task-meta">
          <button
            class="task-status"
            data-next="${escapeHTML(task._id)}">
            Change status ↗
          </button>

          <div class="task-actions">
            <button data-edit="${escapeHTML(task._id)}">
              Edit
            </button>

            <button data-delete="${escapeHTML(task._id)}">
              Delete
            </button>
          </div>
        </div>

      </article>
    `;
  }).join("");
}

// OPEN ADD / EDIT MODAL
function openModal(task) {
  document.getElementById("taskForm").reset();

  document.getElementById("taskId").value =
    task?._id || "";

  document.getElementById("modalTitle").textContent =
    task ? "Shape this task." : "A new little plan.";

  document.getElementById("title").value =
    task?.title || "";

  document.getElementById("description").value =
    task?.description || "";

  document.getElementById("priority").value =
    task?.priority || "Medium";

  document.getElementById("status").value =
    task?.status || "Pending";

  document.getElementById("dueDate").value =
    task?.dueDate
      ? new Date(task.dueDate).toISOString().slice(0, 10)
      : "";

  document.getElementById("saveBtn").innerHTML =
    task
      ? 'Update task <span>↗</span>'
      : 'Save task <span>↗</span>';

  modal.classList.add("show");

  document.getElementById("title").focus();
}

// CLOSE MODAL
function closeModal() {
  modal.classList.remove("show");
}

document.getElementById("openModal")
  .addEventListener("click", () => openModal());

document.getElementById("closeModal")
  .addEventListener("click", closeModal);

modal.addEventListener("click", e => {
  if (e.target === modal) {
    closeModal();
  }
});

// SAVE / UPDATE TASK
document.getElementById("taskForm")
  .addEventListener("submit", async e => {

    e.preventDefault();

    const id =
      document.getElementById("taskId").value;

    const body = {
      title: document.getElementById("title").value.trim(),

      description:
        document.getElementById("description").value.trim(),

      priority:
        document.getElementById("priority").value,

      status:
        document.getElementById("status").value,

      dueDate:
        document.getElementById("dueDate").value || null
    };

    if (!body.title) {
      notify("Please enter a task title.");
      return;
    }

    try {
      await request(
        id ? `${API}/${id}` : API,
        {
          method: id ? "PATCH" : "POST",
          body: JSON.stringify(body)
        }
      );

      closeModal();

      notify(
        id
          ? "Task updated ✦"
          : "A new task has been added ✦"
      );

      await loadTasks();

    } catch (error) {
      console.error("Save task error:", error);
      notify(error.message);
    }
  });

// EDIT / DELETE / CHANGE STATUS
grid.addEventListener("click", async e => {

  const editId = e.target.dataset.edit;
  const deleteId = e.target.dataset.delete;
  const nextId = e.target.dataset.next;

  try {

    if (editId) {
      const result = await request(`${API}/${editId}`);

      openModal(result.data);
    }

    if (deleteId) {

      if (!confirm("Delete this task?")) return;

      await request(
        `${API}/${deleteId}`,
        { method: "DELETE" }
      );

      notify("Task deleted");

      await loadTasks();
    }

    if (nextId) {

      const result =
        await request(`${API}/${nextId}`);

      const order = [
        "Pending",
        "In Progress",
        "Completed"
      ];

      const next =
        order[
          (order.indexOf(result.data.status) + 1) %
          order.length
        ];

      await request(
        `${API}/${nextId}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: next })
        }
      );

      notify(`Moved to ${next}`);

      await loadTasks();
    }

  } catch (error) {
    console.error("Task action error:", error);
    notify(error.message);
  }
});

// STATUS FILTER
document.getElementById("allNav")
  .addEventListener("click", () => setStatus(""));

document.querySelectorAll("[data-status]")
  .forEach(button => {
    button.addEventListener("click", () => {
      setStatus(button.dataset.status);
    });
  });

function setStatus(status) {
  currentStatus = status;

  document.querySelectorAll(".nav-item")
    .forEach(item => {
      item.classList.toggle(
        "active",
        (item.dataset.status || "") === status
      );
    });

  document.getElementById("allNav")
    .classList.toggle("active", !status);

  loadTasks();
}

// PRIORITY AND SORT FILTERS
["priorityFilter", "sortSelect"]
  .forEach(id => {
    document.getElementById(id)
      .addEventListener("change", loadTasks);
  });

// SEARCH
document.getElementById("searchInput")
  .addEventListener("input", () => {

    clearTimeout(searchTimer);

    searchTimer = setTimeout(
      loadTasks,
      250
    );
  });

// RESET FILTERS
document.getElementById("clearFilters")
  .addEventListener("click", () => {

    currentStatus = "";

    document.getElementById("priorityFilter").value = "";

    document.getElementById("sortSelect").value =
      "latest";

    document.getElementById("searchInput").value = "";

    setStatus("");
  });

// INITIAL LOAD
loadTasks();
