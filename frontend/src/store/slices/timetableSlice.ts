import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface TimetableEntry {
  _id: string;
  courseId: {
    _id: string;
    code: string;
    name: string;
  };
  facultyId: {
    _id: string;
    facultyCode: string;
  };
  roomId: {
    _id: string;
    name: string;
    capacity: number;
  };
  timeslotId: {
    _id: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
  };
  classGroup: string;
  status: string;
}

interface TimetableState {
  entries: TimetableEntry[];
  loading: boolean;
  error: string | null;
  conflicts: any[];
}

const initialState: TimetableState = {
  entries: [],
  loading: false,
  error: null,
  conflicts: [],
};

export const fetchTimetable = createAsyncThunk(
  'timetable/fetchAll',
  async (filters?: { role?: string; facultyId?: string; class?: string; day?: string; keyword?: string }) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
    }
    const response = await api.get(`/timetable?${params.toString()}`);
    return response.data;
  }
);

export const generateTimetable = createAsyncThunk(
  'timetable/generate',
  async (regenerate: boolean = false) => {
    const response = await api.post('/timetable/generate', { regenerate });
    return response.data;
  }
);

export const validateTimetable = createAsyncThunk('timetable/validate', async () => {
  const response = await api.post('/timetable/validate');
  return response.data;
});

export const updateEntry = createAsyncThunk(
  'timetable/update',
  async ({ id, data }: { id: string; data: Partial<TimetableEntry> }) => {
    const response = await api.patch(`/timetable/${id}`, data);
    return response.data;
  }
);

const timetableSlice = createSlice({
  name: 'timetable',
  initialState,
  reducers: {
    clearConflicts: (state) => {
      state.conflicts = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTimetable.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTimetable.fulfilled, (state, action) => {
        state.loading = false;
        state.entries = action.payload;
      })
      .addCase(fetchTimetable.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch timetable';
      })
      .addCase(generateTimetable.fulfilled, (state, action) => {
        state.conflicts = action.payload.conflicts || [];
      })
      .addCase(validateTimetable.fulfilled, (state, action) => {
        state.conflicts = action.payload.conflicts || [];
      })
      .addCase(updateEntry.fulfilled, (state, action) => {
        const index = state.entries.findIndex((e) => e._id === action.payload._id);
        if (index !== -1) {
          state.entries[index] = action.payload;
        }
      });
  },
});

export const { clearConflicts } = timetableSlice.actions;
export default timetableSlice.reducer;
