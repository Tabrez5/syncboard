const Task = require("../models/Task");

const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ board: req.params.boardId })
      .populate("assignee", "name email")
      .sort("order");
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, columnId, boardId, priority, dueDate, tags } = req.body;
    const count = await Task.countDocuments({ column: columnId });

    const task = await Task.create({
      title,
      description,
      column: columnId,
      board: boardId,
      priority,
      dueDate,
      tags,
      order: count,
    });

    const populated = await task.populate("assignee", "name email");

    const io = req.app.get("io");
    io.to(boardId).emit("task-created", { boardId, task: populated });

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate("assignee", "name email");
    if (!task) return res.status(404).json({ message: "Task not found" });

    const io = req.app.get("io");
    io.to(task.board.toString()).emit("task-updated", { boardId: task.board, task });

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const io = req.app.get("io");
    io.to(task.board.toString()).emit("task-deleted", { boardId: task.board, taskId: req.params.id });

    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const moveTask = async (req, res) => {
  try {
    const { columnId, order } = req.body;
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { column: columnId, order },
      { new: true }
    ).populate("assignee", "name email");

    const io = req.app.get("io");
    io.to(task.board.toString()).emit("task-updated", { boardId: task.board, task });

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask, moveTask };
