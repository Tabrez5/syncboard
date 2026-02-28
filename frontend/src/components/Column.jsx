import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import { createTask } from "../store/boardSlice";
import TaskCard from "./TaskCard";

function Column({ column }) {
  const dispatch = useDispatch();
  const { tasks, currentBoard } = useSelector((state) => state.board);

  const [showForm, setShowForm] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: "", priority: "medium", dueDate: "", tags: "" });

  const columnTasks = tasks
    .filter((t) => t.column === column._id)
    .sort((a, b) => a.order - b.order);

  const handleAddTask = (e) => {
    e.preventDefault();
    const tags = taskForm.tags ? taskForm.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];
    dispatch(
      createTask({
        title: taskForm.title,
        priority: taskForm.priority,
        dueDate: taskForm.dueDate || null,
        tags,
        columnId: column._id,
        boardId: currentBoard._id,
      })
    );
    setTaskForm({ title: "", priority: "medium", dueDate: "", tags: "" });
    setShowForm(false);
  };

  return (
    <div className="flex-shrink-0 w-72 bg-gray-100 rounded-xl flex flex-col max-h-full">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-gray-700 text-sm">{column.title}</h3>
          <span className="bg-gray-200 text-gray-500 text-xs font-medium px-2 py-0.5 rounded-full">
            {columnTasks.length}
          </span>
        </div>
      </div>

      <Droppable droppableId={column._id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 overflow-y-auto px-3 pb-3 space-y-2 min-h-16 transition-colors ${
              snapshot.isDraggingOver ? "bg-indigo-50" : ""
            }`}
          >
            {columnTasks.map((task, index) => (
              <Draggable key={task._id} draggableId={task._id} index={index}>
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.draggableProps}>
                    <TaskCard task={task} dragHandleProps={provided.dragHandleProps} />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      <div className="px-3 pb-3">
        {showForm ? (
          <form onSubmit={handleAddTask} className="bg-white rounded-lg p-3 border border-gray-200 space-y-2">
            <input
              type="text"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Task title"
              autoFocus
              required
            />
            <div className="flex gap-2">
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                className="flex-1 text-xs px-2 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <input
                type="date"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                className="flex-1 text-xs px-2 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <input
              type="text"
              value={taskForm.tags}
              onChange={(e) => setTaskForm({ ...taskForm, tags: e.target.value })}
              className="w-full text-xs px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Tags (comma separated)"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 text-xs py-1.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50">
                Cancel
              </button>
              <button type="submit" className="flex-1 text-xs py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors">
                Add Task
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowForm(true)}
            className="w-full text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-lg py-2 transition-colors flex items-center justify-center gap-1"
          >
            + Add a task
          </button>
        )}
      </div>
    </div>
  );
}

export default Column;
