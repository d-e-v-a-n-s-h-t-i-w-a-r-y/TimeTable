import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { fetchCourses, createCourse, updateCourse, deleteCourse } from '../store/slices/courseSlice';
import { fetchFaculties } from '../store/slices/facultySlice';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

interface CourseForm {
  code: string;
  name: string;
  credits: number;
  facultyId: string;
  department: string;
}

const CourseManagement = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { courses, loading } = useSelector((state: RootState) => state.course);
  const { faculties } = useSelector((state: RootState) => state.faculty);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CourseForm>();

  useEffect(() => {
    dispatch(fetchCourses());
    dispatch(fetchFaculties());
  }, [dispatch]);

  const onSubmit = async (data: CourseForm) => {
    try {
      if (editingCourse) {
        await dispatch(updateCourse({ id: editingCourse._id, data })).unwrap();
        toast.success('Course updated successfully');
      } else {
        await dispatch(createCourse(data)).unwrap();
        toast.success('Course created successfully');
      }
      setIsModalOpen(false);
      setEditingCourse(null);
      reset();
      dispatch(fetchCourses());
    } catch (error: any) {
      toast.error(error.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await dispatch(deleteCourse(id)).unwrap();
        toast.success('Course deleted successfully');
        dispatch(fetchCourses());
      } catch (error: any) {
        toast.error(error.message || 'Delete failed');
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Course Management</h1>
        <button
          onClick={() => {
            setEditingCourse(null);
            reset();
            setIsModalOpen(true);
          }}
          className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
        >
          Add Course
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {courses.map((course) => (
              <li key={course._id}>
                <div className="px-4 py-4 sm:px-6 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {course.code} - {course.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {course.credits} credits • {course.department}
                    </p>
                    {course.faculty && (
                      <p className="text-sm text-gray-500">Faculty: {course.faculty.facultyCode}</p>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setEditingCourse(course);
                        reset(course);
                        setIsModalOpen(true);
                      }}
                      className="text-primary-600 hover:text-primary-900"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(course._id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setIsModalOpen(false)} />
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit(onSubmit)} className="p-6">
                <h3 className="text-lg font-medium mb-4">
                  {editingCourse ? 'Edit Course' : 'Add Course'}
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Course Code</label>
                    <input
                      {...register('code', { required: 'Course code is required' })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Course Name</label>
                    <input
                      {...register('name', { required: 'Course name is required' })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Credits</label>
                    <input
                      type="number"
                      {...register('credits', { required: 'Credits are required', min: 1 })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Faculty</label>
                    <select
                      {...register('facultyId', { required: 'Faculty is required' })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option value="">Select Faculty</option>
                      {faculties.map((faculty) => (
                        <option key={faculty._id} value={faculty._id}>
                          {faculty.facultyCode} - {faculty.department}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Department</label>
                    <input
                      {...register('department', { required: 'Department is required' })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setEditingCourse(null);
                      reset();
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                  >
                    {editingCourse ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseManagement;
