import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { fetchTimetable, generateTimetable, validateTimetable } from '../store/slices/timetableSlice';
import { fetchFaculties } from '../store/slices/facultySlice';
import toast from 'react-hot-toast';

const TimetableView = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { entries, loading, conflicts } = useSelector((state: RootState) => state.timetable);
  const { faculties } = useSelector((state: RootState) => state.faculty);
  const { user } = useSelector((state: RootState) => state.auth);
  const [filters, setFilters] = useState({ day: '', keyword: '' });
  const isAdminOrTechnician = user?.role === 'admin' || user?.role === 'technician';

  useEffect(() => {
    dispatch(fetchFaculties());
    dispatch(fetchTimetable(isAdminOrTechnician ? {} : { role: 'teacher' }));
  }, [dispatch, isAdminOrTechnician]);

  const handleGenerate = async () => {
    try {
      const result = await dispatch(generateTimetable(false)).unwrap();
      toast.success(result.message || 'Timetable generated successfully');
      dispatch(fetchTimetable());
    } catch (error: any) {
      toast.error(error.message || 'Generation failed');
    }
  };

  const handleValidate = async () => {
    try {
      const result = await dispatch(validateTimetable()).unwrap();
      if (result.valid) {
        toast.success('No conflicts found');
      } else {
        toast.error(`Found ${result.count} conflicts`);
      }
    } catch (error: any) {
      toast.error(error.message || 'Validation failed');
    }
  };

  const filteredEntries = entries.filter((entry) => {
    if (filters.day && entry.timeslotId?.dayOfWeek !== filters.day) return false;
    if (filters.keyword) {
      const keyword = filters.keyword.toLowerCase();
      return (
        entry.courseId?.code?.toLowerCase().includes(keyword) ||
        entry.courseId?.name?.toLowerCase().includes(keyword) ||
        entry.facultyId?.facultyCode?.toLowerCase().includes(keyword) ||
        entry.roomId?.name?.toLowerCase().includes(keyword)
      );
    }
    return true;
  });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const times = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Timetable</h1>
        {isAdminOrTechnician && (
          <div className="flex space-x-3">
            <button
              onClick={handleValidate}
              className="bg-yellow-600 text-white px-4 py-2 rounded-md hover:bg-yellow-700"
            >
              Validate
            </button>
            <button
              onClick={handleGenerate}
              className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
            >
              Generate Timetable
            </button>
          </div>
        )}
      </div>

      {conflicts.length > 0 && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
          <h3 className="font-semibold text-red-800 mb-2">Conflicts Detected:</h3>
          <ul className="list-disc list-inside text-sm text-red-700">
            {conflicts.map((conflict: any, index: number) => (
              <li key={index}>{conflict.message}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-4 flex space-x-4">
        <select
          value={filters.day}
          onChange={(e) => setFilters({ ...filters, day: e.target.value })}
          className="border border-gray-300 rounded-md px-3 py-2"
        >
          <option value="">All Days</option>
          {days.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Search..."
          value={filters.keyword}
          onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
          className="border border-gray-300 rounded-md px-3 py-2 flex-1"
        />
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                  {days.map((day) => (
                    <th key={day} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {times.map((time) => (
                  <tr key={time}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {time}
                    </td>
                    {days.map((day) => {
                      const entry = filteredEntries.find(
                        (e) =>
                          e.timeslotId?.dayOfWeek === day &&
                          e.timeslotId?.startTime?.startsWith(time.substring(0, 2))
                      );
                      return (
                        <td key={day} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {entry ? (
                            <div className="bg-blue-50 p-2 rounded">
                              <p className="font-medium">{entry.courseId?.code}</p>
                              <p className="text-xs">{entry.roomId?.name}</p>
                              <p className="text-xs">{entry.facultyId?.facultyCode}</p>
                            </div>
                          ) : (
                            '-'
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimetableView;
