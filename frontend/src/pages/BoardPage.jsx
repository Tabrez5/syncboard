import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { DragDropContext } from "@hello-pangea/dnd";
import {
  fetchBoardDetails,
  createColumn,
  moveTask,
  clearBoard,
  addTaskFromSocket,
  updateTaskFromSocket,
  deleteTaskFromSocket,
  addColumnFromSocket,
} from "../store/boardSlice";
import { getSocket } from "../socket/socket";
import Navbar from "../components/Navbar";
import Column from "../components/Column";

function BoardPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentBoard, columns, loading } = useSelector((state) => state.board);

  const [newColumnTitle, setNewColumnTitle] = useState("");
  const [showColumnForm, setShowColumnForm] = useState(false);

  useEffect(() => {
    dispatch(fetchBoardDetails(id));

    const socket = getSocket();
    socket.emit("join-board", id);

    socket.on("task-created", ({ task }) => dispatch(addTaskFromSocket(task)));
    socket.on("task-updated", ({ task }) => dispatch(updateTaskFromSocket(task)));
    socket.on("task-deleted", ({ taskId }) => dispatch(deleteTaskFromSocket(taskId)));
    socket.on("column-created", ({ column }) => dispatch(addColumnFromSocket(column)));

    return () => {
      socket.emit("leave-board", id);
      socket.off("task-created");
      socket.off("task-updated");
      socket.off("task-deleted");
      socket.off("column-created");
      dispatch(clearBoard());
    };
  }, [id, dispatch]);

  const handleDragEnd = (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    dispatch(
      moveTask({
        id: draggableId,
        columnId: destination.droppableId,
        order: destination.index,
      })
    );
  };

  const handleAddColumn = (e) => {
    e.preventDefault();
    if (!newColumnTitle.trim()) return;
    dispatch(createColumn({ title: newColumnTitle, boardId: id }));
    setNewColumnTitle("");
    setShowColumnForm(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-gray-500">Loading board...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="px-6 py-4 border-b border-gray-200 bg-white flex items-center gap-4">
        <button onClick={() => navigate("/")} className="text-gray-400 hover:text-gray-600 transition-colors">
          ← Back
        </button>
        {currentBoard && (
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: currentBoard.color }}></div>
            <h1 className="text-lg font-bold text-gray-900">{currentBoard.title}</h1>
            {currentBoard.description && (
              <span className="text-sm text-gray-400 hidden sm:inline">{currentBoard.description}</span>
            )}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-x-auto p-6">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-5 items-start h-full">
            {columns
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((column) => (
                <Column key={column._id} column={column} />
              ))}

            <div className="flex-shrink-0 w-72">
              {showColumnForm ? (
                <form onSubmit={handleAddColumn} className="bg-gray-100 rounded-xl p-3 space-y-2">
                  <input
                    type="text"
                    value={newColumnTitle}
                    onChange={(e) => setNewColumnTitle(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Column name"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setShowColumnForm(false)} className="flex-1 text-xs py-1.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 bg-white">
                      Cancel
                    </button>
                    <button type="submit" className="flex-1 text-xs py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors">
                      Add Column
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setShowColumnForm(true)}
                  className="w-full text-sm text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl py-3 transition-colors"
                >
                  + Add Column
                </button>
              )}
            </div>
          </div>
        </DragDropContext>
      </div>
    </div>
  );
}

export default BoardPage;
