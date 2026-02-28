const express = require("express");
const router = express.Router();
const { getColumns, createColumn, updateColumn, deleteColumn } = require("../controllers/columnController");
const { protect } = require("../middleware/auth");

router.use(protect);
router.get("/:boardId", getColumns);
router.post("/", createColumn);
router.put("/:id", updateColumn);
router.delete("/:id", deleteColumn);

module.exports = router;
