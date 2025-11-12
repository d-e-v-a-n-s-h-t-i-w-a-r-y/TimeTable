import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from './store/store';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import FacultyManagement from './pages/FacultyManagement';
import CourseManagement from './pages/CourseManagement';
import RoomManagement from './pages/RoomManagement';
import TimetableView from './pages/TimetableView';
import ExportPage from './pages/ExportPage';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AuthGuard from './components/AuthGuard';

function App() {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  return (
    <AuthGuard>
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" replace />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="faculty" element={<FacultyManagement />} />
          <Route path="courses" element={<CourseManagement />} />
          <Route path="rooms" element={<RoomManagement />} />
          <Route path="timetable" element={<TimetableView />} />
          <Route path="export" element={<ExportPage />} />
        </Route>
      </Routes>
    </AuthGuard>
  );
}

export default App;
