import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface Course {
  _id: string;
  code: string;
  name: string;
  credits: number;
  facultyId: string;
  department: string;
  faculty?: {
    facultyCode: string;
    department: string;
  };
}

interface CourseState {
  courses: Course[];
  loading: boolean;
  error: string | null;
}

const initialState: CourseState = {
  courses: [],
  loading: false,
  error: null,
};

export const fetchCourses = createAsyncThunk('course/fetchAll', async () => {
  const response = await api.get('/courses');
  return response.data;
});

export const createCourse = createAsyncThunk('course/create', async (data: Partial<Course>) => {
  const response = await api.post('/courses', data);
  return response.data;
});

export const updateCourse = createAsyncThunk(
  'course/update',
  async ({ id, data }: { id: string; data: Partial<Course> }) => {
    const response = await api.patch(`/courses/${id}`, data);
    return response.data;
  }
);

export const deleteCourse = createAsyncThunk('course/delete', async (id: string) => {
  await api.delete(`/courses/${id}`);
  return id;
});

const courseSlice = createSlice({
  name: 'course',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCourses.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = action.payload;
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch courses';
      })
      .addCase(createCourse.fulfilled, (state, action) => {
        state.courses.push(action.payload);
      })
      .addCase(updateCourse.fulfilled, (state, action) => {
        const index = state.courses.findIndex((c) => c._id === action.payload._id);
        if (index !== -1) {
          state.courses[index] = action.payload;
        }
      })
      .addCase(deleteCourse.fulfilled, (state, action) => {
        state.courses = state.courses.filter((c) => c._id !== action.payload);
      });
  },
});

export default courseSlice.reducer;
