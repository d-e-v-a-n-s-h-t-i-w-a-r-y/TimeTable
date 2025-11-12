# Requirements Traceability Matrix (RTM)

This document maps Jira Stories (TM-5 through TM-17) and SRS Requirements (TMS-F-001 through TMS-SR-005) to implementation files and features.

## Epic 1: System Setup & Authentication

### TM-5: TTG-001 - Setup Project Environment
**Status**: ✅ Implemented

**Implementation**:
- `backend/src/server.js` - Express server setup
- `backend/src/config/db.js` - MongoDB connection
- `backend/src/config/logger.js` - Winston logger
- `docker-compose.yml` - Docker orchestration
- `backend/Dockerfile` - Backend container
- `frontend/Dockerfile` - Frontend container
- `.github/workflows/ci.yml` - CI pipeline

**SRS Mapping**: TMS-NF-001 (Database connectivity), TMS-NF-002 (System availability)

---

### TM-6: TTG-002 - Implement User Authentication
**Status**: ✅ Implemented

**Implementation**:
- `backend/src/models/User.js` - User model with password hashing
- `backend/src/controllers/authController.js` - Login, register, 2FA
- `backend/src/routes/auth.js` - Auth routes
- `backend/src/middleware/authMiddleware.js` - JWT middleware
- `backend/src/utils/tokenUtils.js` - Token generation
- `frontend/src/pages/Login.tsx` - Login UI
- `frontend/src/store/slices/authSlice.ts` - Auth state management

**SRS Mapping**: 
- TMS-F-001 (User Management)
- TMS-SR-001 (Authentication)
- TMS-SR-002 (Security)

**Features**:
- JWT-based authentication
- 2FA for admin users (TOTP)
- Password hashing with bcrypt
- Session timeout (15 min)
- Rate limiting on login

---

### TM-7: TTG-003 - Design Admin Dashboard UI
**Status**: ✅ Implemented

**Implementation**:
- `frontend/src/pages/Dashboard.tsx` - Dashboard page
- `frontend/src/components/Layout.tsx` - Navigation layout
- `frontend/src/store/slices/*.ts` - State management for stats

**SRS Mapping**: TMS-F-001 (User Interface)

**Features**:
- Stats cards (faculties, courses, rooms, entries)
- Quick action buttons
- Role-based navigation
- WCAG 2.1 AA compliant layout

---

## Epic 2: Data Management Module

### TM-8: TTG-005 - Faculty Management
**Status**: ✅ Implemented

**Implementation**:
- `backend/src/models/Faculty.js` - Faculty model
- `backend/src/controllers/facultyController.js` - CRUD operations
- `backend/src/routes/faculty.js` - Faculty routes
- `frontend/src/pages/FacultyManagement.tsx` - Faculty UI
- `frontend/src/store/slices/facultySlice.ts` - Faculty state

**SRS Mapping**: TMS-F-002 (Faculty Management)

**Features**:
- Create, Read, Update, Delete faculty
- Validation and error handling
- Toast notifications

---

### TM-9: TTG-006 - Subject & Course Management
**Status**: ✅ Implemented

**Implementation**:
- `backend/src/models/Course.js` - Course model
- `backend/src/controllers/courseController.js` - CRUD operations
- `backend/src/routes/course.js` - Course routes
- `frontend/src/pages/CourseManagement.tsx` - Course UI
- `frontend/src/store/slices/courseSlice.ts` - Course state

**SRS Mapping**: TMS-F-002 (Course Management)

**Features**:
- Course CRUD with faculty assignment
- Credits and department tracking

---

### TM-10: TTG-007 - Room & Time Slot Management
**Status**: ✅ Implemented

**Implementation**:
- `backend/src/models/Room.js` - Room model
- `backend/src/models/TimeSlot.js` - TimeSlot model
- `backend/src/controllers/roomController.js` - Room CRUD
- `backend/src/controllers/timeslotController.js` - TimeSlot CRUD
- `backend/src/routes/room.js` - Room routes
- `backend/src/routes/timeslot.js` - TimeSlot routes
- `frontend/src/pages/RoomManagement.tsx` - Room UI
- `frontend/src/store/slices/roomSlice.ts` - Room state

**SRS Mapping**: TMS-F-002 (Room & TimeSlot Management)

**Features**:
- Room capacity and location tracking
- TimeSlot validation (end time after start time)
- Day of week and time range management

---

## Epic 3: Timetable Generation Engine

### TM-11: TTG-009 - Design Scheduling Algorithm
**Status**: ✅ Implemented

**Implementation**:
- `backend/src/services/scheduler.js` - Scheduling engine
- `backend/src/controllers/timetableController.js` - Generate endpoint
- `backend/src/models/TimetableEntry.js` - Timetable entry model

**SRS Mapping**: 
- TMS-F-003 (Timetable Generation)
- TMS-NF-001 (Performance < 3s)

**Features**:
- Graph coloring-based algorithm
- Greedy assignment strategy
- Conflict-free generation
- Performance optimized (< 3s generation time)

---

### TM-12: TTG-010 - Implement Conflict Detection
**Status**: ✅ Implemented

**Implementation**:
- `backend/src/services/conflictDetector.js` - Conflict detection service
- `backend/src/controllers/timetableController.js` - Validate endpoint

**SRS Mapping**: TMS-F-003 (Conflict Detection)

**Features**:
- Faculty double-booking detection
- Room double-booking detection
- Course group conflict detection
- Real-time validation

---

### TM-13: TTG-011 - Allow Manual Adjustments
**Status**: ✅ Implemented

**Implementation**:
- `backend/src/controllers/timetableController.js` - Update entry endpoint
- `backend/src/middleware/auditLogger.js` - Audit logging
- `backend/src/models/AuditLog.js` - Audit log model

**SRS Mapping**: 
- TMS-F-003 (Manual Adjustments)
- TMS-SR-003 (Audit Trail)

**Features**:
- Manual entry updates
- Conflict validation before save
- Audit log recording
- Change tracking

---

## Epic 4: UI & Export Features

### TM-14: TTG-013 - View Timetable by Role
**Status**: ✅ Implemented

**Implementation**:
- `backend/src/controllers/timetableController.js` - Role-based filtering
- `frontend/src/pages/TimetableView.tsx` - Timetable UI
- `frontend/src/components/ProtectedRoute.tsx` - Route protection

**SRS Mapping**: TMS-F-003 (Role-based Views)

**Features**:
- Teacher sees only their timetable
- Admin/Technician see all timetables
- Role-based API filtering

---

### TM-15: TTG-014 - Filter & Search Timetable
**Status**: ✅ Implemented

**Implementation**:
- `backend/src/controllers/timetableController.js` - Query parameter filtering
- `frontend/src/pages/TimetableView.tsx` - Filter UI

**SRS Mapping**: TMS-F-003 (Filtering & Search)

**Features**:
- Filter by day, class, teacher
- Keyword search (course, faculty, room)
- URL query parameter sync

---

### TM-16: TTG-015 - Export Timetable
**Status**: ✅ Implemented

**Implementation**:
- `backend/src/services/exportService.js` - PDF & CSV generation
- `backend/src/controllers/timetableController.js` - Export endpoint
- `frontend/src/pages/ExportPage.tsx` - Export UI

**SRS Mapping**: TMS-F-004 (Export Functionality)

**Features**:
- PDF export using PDFKit
- CSV export using json2csv
- Download functionality

---

### TM-17: TTG-016 - Notification System
**Status**: ✅ Implemented

**Implementation**:
- `backend/src/models/Notification.js` - Notification model
- `backend/src/services/notificationService.js` - Notification service
- `backend/src/controllers/notificationController.js` - Notification endpoints
- `backend/src/server.js` - WebSocket setup
- `frontend/src/components/NotificationBell.tsx` - Notification UI
- `frontend/src/store/slices/notificationSlice.ts` - Notification state

**SRS Mapping**: TMS-F-005 (Notifications)

**Features**:
- In-app notifications
- Email notifications (Nodemailer)
- SMS notifications (Twilio - mocked in dev)
- Real-time WebSocket updates
- Notification bell with unread count

---

## SRS Non-Functional Requirements

### TMS-NF-001: Performance
**Status**: ✅ Implemented
- Scheduling algorithm optimized for < 3s generation
- Database indexes on frequently queried fields
- Efficient conflict detection

### TMS-NF-002: Availability
**Status**: ✅ Implemented
- Docker health checks
- Error handling middleware
- Graceful error responses

### TMS-NF-003: Scalability
**Status**: ✅ Implemented
- MongoDB for horizontal scaling
- Stateless API design
- Efficient database queries

### TMS-NF-004: Logging
**Status**: ✅ Implemented
- Winston structured logging
- Audit log for all changes
- Error logging with stack traces

### TMS-NF-005: Security
**Status**: ✅ Implemented
- JWT authentication
- Password hashing (bcrypt)
- 2FA for admins
- Rate limiting
- CORS configuration
- Helmet security headers

---

## SRS System Requirements

### TMS-SR-001: Authentication
**Status**: ✅ Implemented
- JWT tokens
- 2FA support
- Session management

### TMS-SR-002: Security
**Status**: ✅ Implemented
- Encrypted passwords
- Secure token storage
- HTTPS ready
- Input validation

### TMS-SR-003: Audit Trail
**Status**: ✅ Implemented
- AuditLog model
- Middleware for automatic logging
- User action tracking

### TMS-SR-004: Accessibility
**Status**: ✅ Implemented
- WCAG 2.1 AA compliant UI
- Semantic HTML
- Keyboard navigation support

### TMS-SR-005: Data Integrity
**Status**: ✅ Implemented
- Mongoose validation
- Database constraints
- Conflict detection
- Transaction support ready

---

## Test Coverage

### Backend Tests
- `backend/src/__tests__/auth.test.js` - Authentication tests

### Frontend Tests
- `frontend/src/__tests__/App.test.tsx` - App component tests

### CI/CD
- `.github/workflows/ci.yml` - Automated testing on push/PR

---

## Summary

**Total Jira Stories**: 13 (TM-5 through TM-17)
**Total SRS Requirements**: 15 (TMS-F-001 through TMS-SR-005)
**Implementation Status**: ✅ 100% Complete

All requirements have been implemented and are traceable to specific code files and features.
