import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/axios";

export const fetchBoards = createAsyncThunk("board/fetchBoards", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/boards");
    return data;
  } catch (error) {
    return rejectWithValue(error.response.data.message);
  }
});

export const createBoard = createAsyncThunk("board/createBoard", async (boardData, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/boards", boardData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response.data.message);
  }
});

export const fetchBoardDetails = createAsyncThunk("board/fetchBoardDetails", async (boardId, { rejectWithValue }) => {
  try {
    const [boardRes, columnsRes, tasksRes] = await Promise.all([
      api.get(`/boards/${boardId}`),
      api.get(`/columns/${boardId}`),
      api.get(`/tasks/${boardId}`),
    ]);
    return { board: boardRes.data, columns: columnsRes.data, tasks: tasksRes.data };
  } catch (error) {
    return rejectWithValue(error.response.data.message);
  }
});

export const createColumn = createAsyncThunk("board/createColumn", async (columnData, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/columns", columnData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response.data.message);
  }
});

export const createTask = createAsyncThunk("board/createTask", async (taskData, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/tasks", taskData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response.data.message);
  }
});

export const updateTask = createAsyncThunk("board/updateTask", async ({ id, updates }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/tasks/${id}`, updates);
    return data;
  } catch (error) {
    return rejectWithValue(error.response.data.message);
  }
});

export const deleteTask = createAsyncThunk("board/deleteTask", async (taskId, { rejectWithValue }) => {
  try {
    await api.delete(`/tasks/${taskId}`);
    return taskId;
  } catch (error) {
    return rejectWithValue(error.response.data.message);
  }
});

export const moveTask = createAsyncThunk("board/moveTask", async ({ id, columnId, order }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/tasks/${id}/move`, { columnId, order });
    return data;
  } catch (error) {
    return rejectWithValue(error.response.data.message);
  }
});

export const deleteBoard = createAsyncThunk("board/deleteBoard", async (boardId, { rejectWithValue }) => {
  try {
    await api.delete(`/boards/${boardId}`);
    return boardId;
  } catch (error) {
    return rejectWithValue(error.response.data.message);
  }
});

const boardSlice = createSlice({
  name: "board",
  initialState: {
    boards: [],
    currentBoard: null,
    columns: [],
    tasks: [],
    loading: false,
    error: null,
  },
  reducers: {
    addTaskFromSocket: (state, action) => {
      const exists = state.tasks.find((t) => t._id === action.payload._id);
      if (!exists) state.tasks.push(action.payload);
    },
    updateTaskFromSocket: (state, action) => {
      const index = state.tasks.findIndex((t) => t._id === action.payload._id);
      if (index !== -1) state.tasks[index] = action.payload;
    },
    deleteTaskFromSocket: (state, action) => {
      state.tasks = state.tasks.filter((t) => t._id !== action.payload);
    },
    addColumnFromSocket: (state, action) => {
      const exists = state.columns.find((c) => c._id === action.payload._id);
      if (!exists) state.columns.push(action.payload);
    },
    clearBoard: (state) => {
      state.currentBoard = null;
      state.columns = [];
      state.tasks = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoards.fulfilled, (state, action) => { state.boards = action.payload; })
      .addCase(createBoard.fulfilled, (state, action) => { state.boards.push(action.payload); })
      .addCase(deleteBoard.fulfilled, (state, action) => {
        state.boards = state.boards.filter((b) => b._id !== action.payload);
      })
      .addCase(fetchBoardDetails.pending, (state) => { state.loading = true; })
      .addCase(fetchBoardDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBoard = action.payload.board;
        state.columns = action.payload.columns;
        state.tasks = action.payload.tasks;
      })
      .addCase(fetchBoardDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createColumn.fulfilled, (state, action) => { state.columns.push(action.payload); })
      .addCase(createTask.fulfilled, (state, action) => { state.tasks.push(action.payload); })
      .addCase(updateTask.fulfilled, (state, action) => {
        const index = state.tasks.findIndex((t) => t._id === action.payload._id);
        if (index !== -1) state.tasks[index] = action.payload;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter((t) => t._id !== action.payload);
      })
      .addCase(moveTask.fulfilled, (state, action) => {
        const index = state.tasks.findIndex((t) => t._id === action.payload._id);
        if (index !== -1) state.tasks[index] = action.payload;
      });
  },
});

export const { addTaskFromSocket, updateTaskFromSocket, deleteTaskFromSocket, addColumnFromSocket, clearBoard } = boardSlice.actions;
export default boardSlice.reducer;
