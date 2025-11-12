import { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const ExportPage = () => {
  const [loading, setLoading] = useState(false);

  const handleExport = async (format: 'pdf' | 'csv') => {
    setLoading(true);
    try {
      const response = await api.get(`/timetable/export?format=${format}`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `timetable.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success(`Timetable exported as ${format.toUpperCase()}`);
    } catch (error: any) {
      toast.error(error.message || 'Export failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Export Timetable</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <p className="text-gray-600 mb-6">
          Export your timetable in various formats for sharing and printing.
        </p>
        <div className="flex space-x-4">
          <button
            onClick={() => handleExport('pdf')}
            disabled={loading}
            className="bg-red-600 text-white px-6 py-3 rounded-md hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? 'Exporting...' : 'Export as PDF'}
          </button>
          <button
            onClick={() => handleExport('csv')}
            disabled={loading}
            className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? 'Exporting...' : 'Export as CSV'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportPage;
