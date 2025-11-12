import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface Room {
  _id: string;
  name: string;
  capacity: number;
  location: string;
}

interface RoomState {
  rooms: Room[];
  loading: boolean;
  error: string | null;
}

const initialState: RoomState = {
  rooms: [],
  loading: false,
  error: null,
};

export const fetchRooms = createAsyncThunk('room/fetchAll', async () => {
  const response = await api.get('/rooms');
  return response.data;
});

export const createRoom = createAsyncThunk('room/create', async (data: Partial<Room>) => {
  const response = await api.post('/rooms', data);
  return response.data;
});

export const updateRoom = createAsyncThunk(
  'room/update',
  async ({ id, data }: { id: string; data: Partial<Room> }) => {
    const response = await api.patch(`/rooms/${id}`, data);
    return response.data;
  }
);

export const deleteRoom = createAsyncThunk('room/delete', async (id: string) => {
  await api.delete(`/rooms/${id}`);
  return id;
});

const roomSlice = createSlice({
  name: 'room',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRooms.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = action.payload;
      })
      .addCase(fetchRooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch rooms';
      })
      .addCase(createRoom.fulfilled, (state, action) => {
        state.rooms.push(action.payload);
      })
      .addCase(updateRoom.fulfilled, (state, action) => {
        const index = state.rooms.findIndex((r) => r._id === action.payload._id);
        if (index !== -1) {
          state.rooms[index] = action.payload;
        }
      })
      .addCase(deleteRoom.fulfilled, (state, action) => {
        state.rooms = state.rooms.filter((r) => r._id !== action.payload);
      });
  },
});

export default roomSlice.reducer;
