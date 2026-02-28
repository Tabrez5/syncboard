const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const boardRoutes = require("./routes/boards");
const columnRoutes = require("./routes/columns");
const taskRoutes = require("./routes/tasks");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/boards", boardRoutes);
app.use("/api/columns", columnRoutes);
app.use("/api/tasks", taskRoutes);

io.on("connection", (socket) => {
  socket.on("join-board", (boardId) => {
    socket.join(boardId);
  });

  socket.on("leave-board", (boardId) => {
    socket.leave(boardId);
  });

  socket.on("task-updated", (data) => {
    socket.to(data.boardId).emit("task-updated", data);
  });

  socket.on("task-created", (data) => {
    socket.to(data.boardId).emit("task-created", data);
  });

  socket.on("task-deleted", (data) => {
    socket.to(data.boardId).emit("task-deleted", data);
  });

  socket.on("column-created", (data) => {
    socket.to(data.boardId).emit("column-created", data);
  });

  socket.on("disconnect", () => {});
});

app.set("io", io);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    server.listen(process.env.PORT || 5000, () => {
      console.log(`Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => console.log(err));
