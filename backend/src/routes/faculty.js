/**
 * Faculty Routes
 * Jira: TM-8
 */

const express = require('express');
const router = express.Router();
const {
  getAllFaculties,
  getFacultyById,
  createFaculty,
  updateFaculty,
  deleteFaculty,
} = require('../controllers/facultyController');
const { authMiddleware, roleCheck } = require('../middleware/authMiddleware');
const auditLogger = require('../middleware/auditLogger');
const { validateObjectId } = require('../utils/validation');

// All routes require authentication
router.use(authMiddleware);

// CRUD operations (admin and technician only)
router.get('/', getAllFaculties);
router.get('/:id', validateObjectId('id'), getFacultyById);
router.post('/', roleCheck('admin', 'technician'), auditLogger('create', 'faculty'), createFaculty);
router.patch('/:id', roleCheck('admin', 'technician'), validateObjectId('id'), auditLogger('update', 'faculty'), updateFaculty);
router.delete('/:id', roleCheck('admin', 'technician'), validateObjectId('id'), auditLogger('delete', 'faculty'), deleteFaculty);

module.exports = router;
