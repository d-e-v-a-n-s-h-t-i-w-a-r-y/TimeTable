import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import facultyReducer from './slices/facultySlice';
import courseReducer from './slices/courseSlice';
import roomReducer from './slices/roomSlice';
import timetableReducer from './slices/timetableSlice';
import notificationReducer from './slices/notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    faculty: facultyReducer,
    course: courseReducer,
    room: roomReducer,
    timetable: timetableReducer,
    notification: notificationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
