const Column = require("../models/Column");
const Task = require("../models/Task");
const Board = require("../models/Board");

const getColumns = async (req, res) => {
  try {
    const columns = await Column.find({ board: req.params.boardId }).sort("order");
    res.json(columns);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createColumn = async (req, res) => {
  try {
    const { title, boardId } = req.body;
    const count = await Column.countDocuments({ board: boardId });
    const column = await Column.create({ title, board: boardId, order: count });

    const io = req.app.get("io");
    io.to(boardId).emit("column-created", { boardId, column });

    res.status(201).json(column);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateColumn = async (req, res) => {
  try {
    const column = await Column.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!column) return res.status(404).json({ message: "Column not found" });
    res.json(column);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteColumn = async (req, res) => {
  try {
    await Task.deleteMany({ column: req.params.id });
    await Column.findByIdAndDelete(req.params.id);
    res.json({ message: "Column deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getColumns, createColumn, updateColumn, deleteColumn };
