const express = require("express");
const router = express.Router();
const { getTasks, createTask, updateTask, deleteTask, moveTask } = require("../controllers/taskController");
const { protect } = require("../middleware/auth");

router.use(protect);
router.get("/:boardId", getTasks);
router.post("/", createTask);
router.put("/:id", updateTask);
router.put("/:id/move", moveTask);
router.delete("/:id", deleteTask);

module.exports = router;
