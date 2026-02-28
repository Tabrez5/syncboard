const Board = require("../models/Board");
const Column = require("../models/Column");
const Task = require("../models/Task");

const getBoards = async (req, res) => {
  try {
    const boards = await Board.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }],
    }).populate("owner", "name email");
    res.json(boards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createBoard = async (req, res) => {
  try {
    const { title, description, color } = req.body;
    const board = await Board.create({
      title,
      description,
      color,
      owner: req.user._id,
      members: [req.user._id],
    });

    await Column.insertMany([
      { title: "To Do", board: board._id, order: 0 },
      { title: "In Progress", board: board._id, order: 1 },
      { title: "Done", board: board._id, order: 2 },
    ]);

    res.status(201).json(board);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id).populate("owner", "name email").populate("members", "name email");
    if (!board) return res.status(404).json({ message: "Board not found" });

    const isMember = board.members.some((m) => m._id.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: "Access denied" });

    res.json(board);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ message: "Board not found" });
    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owner can update this board" });
    }

    const updated = await Board.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ message: "Board not found" });
    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owner can delete this board" });
    }

    await Task.deleteMany({ board: req.params.id });
    await Column.deleteMany({ board: req.params.id });
    await Board.findByIdAndDelete(req.params.id);

    res.json({ message: "Board deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getBoards, createBoard, getBoard, updateBoard, deleteBoard };
