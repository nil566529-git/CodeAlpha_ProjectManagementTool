import Task from "../models/Task.js";
import Project from "../models/Project.js";

const ensureMember = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return { error: "Project not found", code: 404 };
  const isMember = project.members.some((m) => m.toString() === userId.toString());
  if (!isMember) return { error: "You don't have access to this project", code: 403 };
  return { project };
};

export const getTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { error, code } = await ensureMember(projectId, req.user._id);
    if (error) return res.status(code).json({ message: error });

    const tasks = await Task.find({ project: projectId })
      .populate("assignees", "name email avatarColor")
      .populate("comments.author", "name email avatarColor")
      .sort({ order: 1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch tasks", error: error.message });
  }
};

export const createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { error, code } = await ensureMember(projectId, req.user._id);
    if (error) return res.status(code).json({ message: error });

    const { title, description, column, assignees, priority, dueDate } = req.body;
    if (!title) return res.status(400).json({ message: "Task title is required" });

    const count = await Task.countDocuments({ project: projectId, column: column || "To Do" });

    const task = await Task.create({
      project: projectId,
      title,
      description,
      column: column || "To Do",
      assignees: assignees || [],
      priority: priority || "Medium",
      dueDate,
      order: count,
    });

    const populated = await Task.findById(task._id).populate("assignees", "name email avatarColor");

    req.io.to(projectId).emit("task:created", populated);
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: "Could not create task", error: error.message });
  }
};

export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const { error, code } = await ensureMember(task.project, req.user._id);
    if (error) return res.status(code).json({ message: error });

    const { title, description, column, assignees, priority, dueDate, order } = req.body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (column !== undefined) task.column = column;
    if (assignees !== undefined) task.assignees = assignees;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (order !== undefined) task.order = order;

    await task.save();
    const populated = await Task.findById(task._id)
      .populate("assignees", "name email avatarColor")
      .populate("comments.author", "name email avatarColor");

    req.io.to(task.project.toString()).emit("task:updated", populated);
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: "Could not update task", error: error.message });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const { error, code } = await ensureMember(task.project, req.user._id);
    if (error) return res.status(code).json({ message: error });

    const projectId = task.project.toString();
    await task.deleteOne();

    req.io.to(projectId).emit("task:deleted", { taskId: req.params.taskId });
    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete task", error: error.message });
  }
};

export const addComment = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const { error, code } = await ensureMember(task.project, req.user._id);
    if (error) return res.status(code).json({ message: error });

    const { text } = req.body;
    if (!text) return res.status(400).json({ message: "Comment text is required" });

    task.comments.push({ author: req.user._id, text });
    await task.save();

    const populated = await Task.findById(task._id)
      .populate("assignees", "name email avatarColor")
      .populate("comments.author", "name email avatarColor");

    req.io.to(task.project.toString()).emit("task:updated", populated);
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: "Could not add comment", error: error.message });
  }
};
