import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { fetchFaculties, createFaculty, updateFaculty, deleteFaculty } from '../store/slices/facultySlice';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

interface FacultyForm {
  userId: string;
  facultyCode: string;
  department: string;
  contact?: string;
}

const FacultyManagement = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { faculties, loading } = useSelector((state: RootState) => state.faculty);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<any>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FacultyForm>();

  useEffect(() => {
    dispatch(fetchFaculties());
  }, [dispatch]);

  const onSubmit = async (data: FacultyForm) => {
    try {
      if (editingFaculty) {
        await dispatch(updateFaculty({ id: editingFaculty._id, data })).unwrap();
        toast.success('Faculty updated successfully');
      } else {
        await dispatch(createFaculty(data)).unwrap();
        toast.success('Faculty created successfully');
      }
      setIsModalOpen(false);
      setEditingFaculty(null);
      reset();
      dispatch(fetchFaculties());
    } catch (error: any) {
      toast.error(error.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this faculty?')) {
      try {
        await dispatch(deleteFaculty(id)).unwrap();
        toast.success('Faculty deleted successfully');
        dispatch(fetchFaculties());
      } catch (error: any) {
        toast.error(error.message || 'Delete failed');
      }
    }
  };

  const handleEdit = (faculty: any) => {
    setEditingFaculty(faculty);
    reset(faculty);
    setIsModalOpen(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Faculty Management</h1>
        <button
          onClick={() => {
            setEditingFaculty(null);
            reset();
            setIsModalOpen(true);
          }}
          className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
        >
          Add Faculty
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {faculties.map((faculty) => (
              <li key={faculty._id}>
                <div className="px-4 py-4 sm:px-6 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {faculty.facultyCode} - {faculty.department}
                    </p>
                    <p className="text-sm text-gray-500">{faculty.user?.name}</p>
                    {faculty.contact && <p className="text-sm text-gray-500">{faculty.contact}</p>}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(faculty)}
                      className="text-primary-600 hover:text-primary-900"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(faculty._id)}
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
                  {editingFaculty ? 'Edit Faculty' : 'Add Faculty'}
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">User ID</label>
                    <input
                      {...register('userId', { required: 'User ID is required' })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                    {errors.userId && <p className="text-red-600 text-sm">{errors.userId.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Faculty Code</label>
                    <input
                      {...register('facultyCode', { required: 'Faculty code is required' })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                    {errors.facultyCode && <p className="text-red-600 text-sm">{errors.facultyCode.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Department</label>
                    <input
                      {...register('department', { required: 'Department is required' })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                    {errors.department && <p className="text-red-600 text-sm">{errors.department.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Contact</label>
                    <input
                      {...register('contact')}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setEditingFaculty(null);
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
                    {editingFaculty ? 'Update' : 'Create'}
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

export default FacultyManagement;
