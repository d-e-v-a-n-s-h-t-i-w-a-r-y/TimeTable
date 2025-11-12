/**
 * Course Routes
 * Jira: TM-9
 */

const express = require('express');
const router = express.Router();
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require('../controllers/courseController');
const { authMiddleware, roleCheck } = require('../middleware/authMiddleware');
const auditLogger = require('../middleware/auditLogger');
const { validateObjectId } = require('../utils/validation');

router.use(authMiddleware);

router.get('/', getAllCourses);
router.get('/:id', validateObjectId('id'), getCourseById);
router.post('/', roleCheck('admin', 'technician'), auditLogger('create', 'course'), createCourse);
router.patch('/:id', roleCheck('admin', 'technician'), validateObjectId('id'), auditLogger('update', 'course'), updateCourse);
router.delete('/:id', roleCheck('admin', 'technician'), validateObjectId('id'), auditLogger('delete', 'course'), deleteCourse);

module.exports = router;
