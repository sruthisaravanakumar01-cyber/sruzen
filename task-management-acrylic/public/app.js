const API = "https://sruzen.onrender.com/api/tasks";
const grid = document.getElementById("taskGrid");
const modal = document.getElementById("modalBackdrop");
let currentStatus = "";
let toastTimer;

document.getElementById("today").textContent = new Date().toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long" });

function notify(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
async function request(url, options = {}) {
  const response = await fetch(url, { headers: { "Content-Type":"application/json" }, ...options });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Something went wrong");
  return result;
}
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
async function loadTasks() {
  const params = new URLSearchParams();
  if (currentStatus) params.set("status", currentStatus);
  if (document.getElementById("priorityFilter").value) params.set("priority", document.getElementById("priorityFilter").value);
  if (document.getElementById("searchInput").value.trim()) params.set("search", document.getElementById("searchInput").value.trim());
  params.set("sort", document.getElementById("sortSelect").value);
  try {
    const [taskResult, statsResult] = await Promise.all([request(`${API}?${params}`), request(`${API}/stats`)]);
    renderTasks(taskResult.data); renderStats(statsResult.data);
  } catch (error) {
    grid.innerHTML = `<div class="empty"><span>!</span><h3>Could not load tasks</h3><p>${escapeHTML(error.message)}. Check MongoDB and restart the server.</p></div>`;
  }
}
function renderStats(s) {
  document.getElementById("totalStat").textContent = s.total;
  document.getElementById("pendingStat").textContent = s.pending;
  document.getElementById("progressStat").textContent = s.inProgress;
  document.getElementById("doneStat").textContent = s.completed;
  document.getElementById("navCount").textContent = s.total;
}
function renderTasks(tasks) {
  if (!tasks.length) {
    grid.innerHTML = `<div class="empty"><span>✧</span><h3>Your canvas is clear</h3><p>No matching tasks. Add a task or reset the filters.</p></div>`;
    return;
  }
  grid.innerHTML = tasks.map(task => {
    const date = task.dueDate ? new Date(task.dueDate).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" }) : "No due date";
    const priorityClass = task.priority.toLowerCase();
    return `<article class="task-card" style="--wash:${task.priority === "High" ? "#e9b1a5" : task.priority === "Low" ? "#b8d0bd" : "#e6c99d"}">
      <div class="task-head"><span class="pill ${priorityClass}">${escapeHTML(task.priority)} PRIORITY</span><button class="menu" aria-label="Task options">✦</button></div>
      <h3>${escapeHTML(task.title)}</h3><p>${escapeHTML(task.description || "A fresh space for your next step.")}</p>
      <div class="task-meta"><span>◷ ${escapeHTML(date)}</span><span>${escapeHTML(task.status)}</span></div>
      <div class="task-meta"><button class="task-status" data-next="${escapeHTML(task._id)}">Change status ↗</button><div class="task-actions"><button data-edit="${escapeHTML(task._id)}">Edit</button><button data-delete="${escapeHTML(task._id)}">Delete</button></div></div>
    </article>`;
  }).join("");
}
function openModal(task) {
  document.getElementById("taskForm").reset();
  document.getElementById("taskId").value = task?._id || "";
  document.getElementById("modalTitle").textContent = task ? "Shape this task." : "A new little plan.";
  document.getElementById("title").value = task?.title || "";
  document.getElementById("description").value = task?.description || "";
  document.getElementById("priority").value = task?.priority || "Medium";
  document.getElementById("status").value = task?.status || "Pending";
  document.getElementById("dueDate").value = task?.dueDate ? new Date(task.dueDate).toISOString().slice(0,10) : "";
  document.getElementById("saveBtn").innerHTML = task ? 'Update task <span>↗</span>' : 'Save task <span>↗</span>';
  modal.classList.add("show");
  document.getElementById("title").focus();
}
function closeModal(){ modal.classList.remove("show"); }
document.getElementById("openModal").addEventListener("click", () => openModal());
document.getElementById("closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
document.getElementById("taskForm").addEventListener("submit", async e => {
  e.preventDefault();
  const id = document.getElementById("taskId").value;
  const body = {
    title: document.getElementById("title").value.trim(),
    description: document.getElementById("description").value.trim(),
    priority: document.getElementById("priority").value,
    status: document.getElementById("status").value,
    dueDate: document.getElementById("dueDate").value || null
  };
  try {
    await request(id ? `${API}/${id}` : API, { method:id ? "PATCH" : "POST", body:JSON.stringify(body) });
    closeModal(); notify(id ? "Task updated ✦" : "A new task has been added ✦"); loadTasks();
  } catch (error) { notify(error.message); }
});
grid.addEventListener("click", async e => {
  const editId = e.target.dataset.edit;
  const deleteId = e.target.dataset.delete;
  const nextId = e.target.dataset.next;
  try {
    if (editId) { const result = await request(`${API}/${editId}`); openModal(result.data); }
    if (deleteId && confirm("Delete this task?")) { await request(`${API}/${deleteId}`, { method:"DELETE" }); notify("Task deleted"); loadTasks(); }
    if (nextId) {
      const result = await request(`${API}/${nextId}`);
      const order = ["Pending", "In Progress", "Completed"];
      const next = order[(order.indexOf(result.data.status) + 1) % order.length];
      await request(`${API}/${nextId}`, { method:"PATCH", body:JSON.stringify({ status:next }) });
      notify(`Moved to ${next}`); loadTasks();
    }
  } catch (error) { notify(error.message); }
});
document.getElementById("allNav").addEventListener("click", () => setStatus(""));
document.querySelectorAll("[data-status]").forEach(button => button.addEventListener("click", () => setStatus(button.dataset.status)));
function setStatus(status) {
  currentStatus = status;
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", (item.dataset.status || "") === status));
  document.getElementById("allNav").classList.toggle("active", !status);
  loadTasks();
}
["priorityFilter","sortSelect"].forEach(id => document.getElementById(id).addEventListener("change", loadTasks));
let searchTimer;
document.getElementById("searchInput").addEventListener("input", () => { clearTimeout(searchTimer); searchTimer = setTimeout(loadTasks, 250); });
document.getElementById("clearFilters").addEventListener("click", () => {
  currentStatus = ""; document.getElementById("priorityFilter").value = "";
  document.getElementById("sortSelect").value = "latest"; document.getElementById("searchInput").value = "";
  setStatus("");
});
loadTasks();
