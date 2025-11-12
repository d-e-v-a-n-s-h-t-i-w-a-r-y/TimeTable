# Timetable Management System (TM-SYS)

A comprehensive MERN stack application for managing academic timetables with automated scheduling, conflict detection, and role-based access control.

## Features

- **User Authentication**: JWT-based authentication with 2FA for admins
- **Role-Based Access**: Admin, Technician, and Teacher roles
- **Data Management**: CRUD operations for Faculty, Courses, Rooms, and TimeSlots
- **Automated Scheduling**: Graph coloring-based algorithm for conflict-free timetable generation
- **Conflict Detection**: Real-time validation of timetable entries
- **Export Functionality**: PDF and CSV export options
- **Notifications**: Real-time in-app notifications via WebSocket
- **Audit Logging**: Complete audit trail for all system actions

## Tech Stack

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Socket.io for WebSocket
- Winston for logging
- PDFKit & json2csv for exports

### Frontend
- React 18 + TypeScript
- Redux Toolkit for state management
- TailwindCSS for styling
- React Router for navigation
- React Hook Form for forms
- Socket.io-client for real-time updates

## Prerequisites

- Node.js 20+
- Docker and Docker Compose (optional)
- MongoDB (if not using Docker)

## Installation

### Using Docker (Recommended)

1. Clone the repository:
```bash
git clone <repository-url>
cd TTable
```

2. Create environment file:
```bash
cp backend/.env.example backend/.env
```

3. Update `backend/.env` with your configuration

4. Start services:
```bash
docker-compose up --build
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Manual Installation

1. Install backend dependencies:
```bash
cd backend
npm install
```

2. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

3. Start MongoDB (if not using Docker):
```bash
mongod
```

4. Start backend:
```bash
cd backend
npm run dev
```

5. Start frontend (in a new terminal):
```bash
cd frontend
npm start
```

## Environment Variables

Create `backend/.env`:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/timetable
JWT_SECRET=your-secret-key
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USER=
SMTP_PASS=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/2fa/setup` - Setup 2FA
- `POST /api/auth/2fa/verify` - Verify 2FA

### Faculty
- `GET /api/faculty` - Get all faculties
- `POST /api/faculty` - Create faculty
- `PATCH /api/faculty/:id` - Update faculty
- `DELETE /api/faculty/:id` - Delete faculty

### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create course
- `PATCH /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

### Rooms
- `GET /api/rooms` - Get all rooms
- `POST /api/rooms` - Create room
- `PATCH /api/rooms/:id` - Update room
- `DELETE /api/rooms/:id` - Delete room

### Timetable
- `GET /api/timetable` - Get timetable entries (with filters)
- `POST /api/timetable/generate` - Generate timetable
- `POST /api/timetable/validate` - Validate timetable
- `PATCH /api/timetable/:id` - Update entry
- `GET /api/timetable/export?format=pdf|csv` - Export timetable

### Notifications
- `GET /api/notifications` - Get user notifications
- `PATCH /api/notifications/:id/read` - Mark as read
- `POST /api/notifications/send` - Send notification

## Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Project Structure

```
timetable/
├── backend/
│   ├── src/
│   │   ├── config/       # Database, logger configs
│   │   ├── models/       # Mongoose models
│   │   ├── routes/       # API routes
│   │   ├── controllers/  # Route controllers
│   │   ├── services/     # Business logic
│   │   ├── middleware/   # Auth, error handling
│   │   └── utils/        # Helper functions
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/        # Page components
│   │   ├── components/   # Reusable components
│   │   ├── store/        # Redux store and slices
│   │   └── services/     # API service
│   └── package.json
└── docker-compose.yml
```

## Jira Stories & SRS Requirements

This project implements all requirements from:
- **Jira Stories**: TM-5 through TM-17
- **SRS Requirements**: TMS-F-001 through TMS-SR-005

See code comments for specific mappings.

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request
