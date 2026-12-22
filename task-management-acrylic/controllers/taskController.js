const mongoose = require("mongoose");
const Task = require("../models/taskModel");

const validStatuses = ["Pending", "In Progress", "Completed"];
const validPriorities = ["Low", "Medium", "High"];

exports.createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    if (!title || !String(title).trim()) return res.status(400).json({ success: false, message: "Title is required." });
    if (status && !validStatuses.includes(status)) return res.status(400).json({ success: false, message: "Status must be Pending, In Progress or Completed." });
    if (priority && !validPriorities.includes(priority)) return res.status(400).json({ success: false, message: "Priority must be Low, Medium or High." });
    if (dueDate && Number.isNaN(Date.parse(dueDate))) return res.status(400).json({ success: false, message: "Please provide a valid dueDate." });
    const task = await Task.create({ title, description, status, priority, dueDate: dueDate || null });
    res.status(201).json({ success: true, message: "Task created successfully.", data: task });
  } catch (error) { next(error); }
};

exports.getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, sort, page = 1, limit = 100, overdue } = req.query;
    const filter = {};
    if (status) {
      if (!validStatuses.includes(status)) return res.status(400).json({ success: false, message: "Invalid status filter." });
      filter.status = status;
    }
    if (priority) {
      if (!validPriorities.includes(priority)) return res.status(400).json({ success: false, message: "Invalid priority filter." });
      filter.priority = priority;
    }
    if (search) filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    if (overdue === "true") filter.dueDate = { $lt: new Date() }, filter.status = { $ne: "Completed" };
    const sortOptions = sort === "dueDate" ? { dueDate: 1 } : sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 100));
    const [tasks, total] = await Promise.all([
      Task.find(filter).sort(sortOptions).skip((safePage - 1) * safeLimit).limit(safeLimit),
      Task.countDocuments(filter)
    ]);
    res.json({ success: true, count: tasks.length, total, page: safePage, pages: Math.ceil(total / safeLimit), data: tasks });
  } catch (error) { next(error); }
};

exports.getTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task ID." });
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.json({ success: true, data: task });
  } catch (error) { next(error); }
};

exports.updateTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task ID." });
    const allowed = ["title", "description", "status", "priority", "dueDate"];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    if (Object.keys(updates).length === 0) return res.status(400).json({ success: false, message: "Provide at least one field to update." });
    if (updates.title !== undefined && !String(updates.title).trim()) return res.status(400).json({ success: false, message: "Title cannot be empty." });
    if (updates.status && !validStatuses.includes(updates.status)) return res.status(400).json({ success: false, message: "Invalid status value." });
    if (updates.priority && !validPriorities.includes(updates.priority)) return res.status(400).json({ success: false, message: "Invalid priority value." });
    if (updates.dueDate === "") updates.dueDate = null;
    if (updates.dueDate && Number.isNaN(Date.parse(updates.dueDate))) return res.status(400).json({ success: false, message: "Please provide a valid dueDate." });
    const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.json({ success: true, message: "Task updated successfully.", data: task });
  } catch (error) { next(error); }
};

exports.deleteTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task ID." });
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    res.json({ success: true, message: "Task deleted successfully.", data: task });
  } catch (error) { next(error); }
};

exports.getStats = async (req, res, next) => {
  try {
    const [total, pending, inProgress, completed] = await Promise.all([
      Task.countDocuments(), Task.countDocuments({ status: "Pending" }),
      Task.countDocuments({ status: "In Progress" }), Task.countDocuments({ status: "Completed" })
    ]);
    res.json({ success: true, data: { total, pending, inProgress, completed } });
  } catch (error) { next(error); }
};
