import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface Faculty {
  _id: string;
  userId: string;
  facultyCode: string;
  department: string;
  contact?: string;
  user?: {
    name: string;
    email: string;
  };
}

interface FacultyState {
  faculties: Faculty[];
  loading: boolean;
  error: string | null;
}

const initialState: FacultyState = {
  faculties: [],
  loading: false,
  error: null,
};

export const fetchFaculties = createAsyncThunk('faculty/fetchAll', async () => {
  const response = await api.get('/faculty');
  return response.data;
});

export const createFaculty = createAsyncThunk('faculty/create', async (data: Partial<Faculty>) => {
  const response = await api.post('/faculty', data);
  return response.data;
});

export const updateFaculty = createAsyncThunk(
  'faculty/update',
  async ({ id, data }: { id: string; data: Partial<Faculty> }) => {
    const response = await api.patch(`/faculty/${id}`, data);
    return response.data;
  }
);

export const deleteFaculty = createAsyncThunk('faculty/delete', async (id: string) => {
  await api.delete(`/faculty/${id}`);
  return id;
});

const facultySlice = createSlice({
  name: 'faculty',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFaculties.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchFaculties.fulfilled, (state, action) => {
        state.loading = false;
        state.faculties = action.payload;
      })
      .addCase(fetchFaculties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch faculties';
      })
      .addCase(createFaculty.fulfilled, (state, action) => {
        state.faculties.push(action.payload);
      })
      .addCase(updateFaculty.fulfilled, (state, action) => {
        const index = state.faculties.findIndex((f) => f._id === action.payload._id);
        if (index !== -1) {
          state.faculties[index] = action.payload;
        }
      })
      .addCase(deleteFaculty.fulfilled, (state, action) => {
        state.faculties = state.faculties.filter((f) => f._id !== action.payload);
      });
  },
});

export default facultySlice.reducer;
