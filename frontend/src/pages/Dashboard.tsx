import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { fetchFaculties } from '../store/slices/facultySlice';
import { fetchCourses } from '../store/slices/courseSlice';
import { fetchRooms } from '../store/slices/roomSlice';
import { fetchTimetable } from '../store/slices/timetableSlice';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { faculties } = useSelector((state: RootState) => state.faculty);
  const { courses } = useSelector((state: RootState) => state.course);
  const { rooms } = useSelector((state: RootState) => state.room);
  const { entries } = useSelector((state: RootState) => state.timetable);

  useEffect(() => {
    if (user?.role === 'admin' || user?.role === 'technician') {
      dispatch(fetchFaculties());
      dispatch(fetchCourses());
      dispatch(fetchRooms());
    }
    dispatch(fetchTimetable());
  }, [dispatch, user]);

  const stats = [
    {
      name: 'Faculties',
      value: faculties.length,
      link: '/faculty',
      color: 'bg-blue-500',
    },
    {
      name: 'Courses',
      value: courses.length,
      link: '/courses',
      color: 'bg-green-500',
    },
    {
      name: 'Rooms',
      value: rooms.length,
      link: '/rooms',
      color: 'bg-yellow-500',
    },
    {
      name: 'Timetable Entries',
      value: entries.length,
      link: '/timetable',
      color: 'bg-purple-500',
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">Welcome back, {user?.name}!</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.name}
            to={stat.link}
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow"
          >
            <div className="p-5">
              <div className="flex items-center">
                <div className={`${stat.color} p-3 rounded-md`}>
                  <span className="text-white text-2xl font-bold">{stat.value}</span>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(user?.role === 'admin' || user?.role === 'technician') && (
            <>
              <Link
                to="/timetable"
                className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow"
              >
                <h3 className="text-lg font-semibold mb-2">Generate Timetable</h3>
                <p className="text-gray-600">Create a new timetable automatically</p>
              </Link>
              <Link
                to="/export"
                className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow"
              >
                <h3 className="text-lg font-semibold mb-2">Export Timetable</h3>
                <p className="text-gray-600">Export timetable as PDF or CSV</p>
              </Link>
            </>
          )}
          <Link
            to="/timetable"
            className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow"
          >
            <h3 className="text-lg font-semibold mb-2">View Timetable</h3>
            <p className="text-gray-600">View your timetable schedule</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
