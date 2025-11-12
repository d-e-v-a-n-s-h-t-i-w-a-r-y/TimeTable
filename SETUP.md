# Setup Guide - Timetable Management System

## Prerequisites

1. **Node.js 20+** - Download from https://nodejs.org/
2. **MongoDB** - Choose one option:
   - **Option A**: Install MongoDB locally from https://www.mongodb.com/try/download/community
   - **Option B**: Use Docker (recommended) - `docker run -d -p 27017:27017 mongo:7`
   - **Option C**: Use MongoDB Atlas (cloud) - https://www.mongodb.com/cloud/atlas

## Step-by-Step Setup

### 1. Install Backend Dependencies

```powershell
cd C:\Users\devom\TTable\backend
npm install
```

### 2. Configure Environment Variables

The `.env` file has been created in `backend/.env` with the following configuration:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/timetable
JWT_SECRET=supersecurejwtsecret_change_this_in_production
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

**Important**: 
- If using MongoDB Atlas, update `MONGO_URI` with your connection string
- Change `JWT_SECRET` to a secure random string in production

### 3. Start MongoDB

**If using local MongoDB:**
```powershell
# Make sure MongoDB service is running
# On Windows, MongoDB usually runs as a service automatically
```

**If using Docker:**
```powershell
docker run -d -p 27017:27017 --name timetable-mongo mongo:7
```

**If using MongoDB Atlas:**
- No local setup needed, just update the `MONGO_URI` in `.env`

### 4. Seed Database (Optional - Creates Sample Data)

```powershell
cd C:\Users\devom\TTable\backend
npm run seed
```

This creates:
- Admin user: `admin@timetable.com` / `admin123`
- Technician user: `technician@timetable.com` / `tech123`
- Teacher users: `john@timetable.com` / `teacher123`
- Sample faculties, courses, rooms, and timeslots

### 5. Start Backend Server

```powershell
cd C:\Users\devom\TTable\backend
npm run dev
```

Backend will run on `http://localhost:5000`

### 6. Install Frontend Dependencies

Open a **new PowerShell window**:

```powershell
cd C:\Users\devom\TTable\frontend
npm install
```

### 7. Start Frontend

```powershell
cd C:\Users\devom\TTable\frontend
npm start
```

Frontend will run on `http://localhost:3000`

## Quick Start (All Commands)

**Terminal 1 - Backend:**
```powershell
cd C:\Users\devom\TTable\backend
npm install
npm run seed
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd C:\Users\devom\TTable\frontend
npm install
npm start
```

## Using Docker Compose (Alternative)

If you prefer Docker for everything:

```powershell
cd C:\Users\devom\TTable
docker-compose up --build
```

This starts:
- MongoDB on port 27017
- Backend on port 5000
- Frontend on port 3000

## Troubleshooting

### MongoDB Connection Error

**Error**: `MongoDB connection error: connect ECONNREFUSED`

**Solutions**:
1. Make sure MongoDB is running:
   ```powershell
   # Check if MongoDB service is running
   Get-Service MongoDB
   ```
2. If using Docker, check container:
   ```powershell
   docker ps
   ```
3. Try different connection string:
   - Local: `mongodb://localhost:27017/timetable`
   - Docker: `mongodb://mongo:27017/timetable` (if using docker-compose)
   - Atlas: `mongodb+srv://username:password@cluster.mongodb.net/timetable`

### Port Already in Use

**Error**: `Port 5000 is already in use`

**Solution**: Change `PORT` in `backend/.env` to a different port (e.g., `5001`)

### Module Not Found

**Error**: `Cannot find module 'xyz'`

**Solution**: 
```powershell
cd C:\Users\devom\TTable\backend
npm install
```

## Access the Application

Once both servers are running:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health

## Default Login Credentials (After Seeding)

- **Admin**: `admin@timetable.com` / `admin123`
- **Technician**: `technician@timetable.com` / `tech123`
- **Teacher**: `john@timetable.com` / `teacher123`

## Next Steps

1. Login with admin credentials
2. Navigate to Dashboard
3. Add Faculties, Courses, and Rooms
4. Generate Timetable
5. Export as PDF or CSV

## Support

If you encounter any issues, check:
1. MongoDB is running and accessible
2. All environment variables are set correctly
3. All dependencies are installed
4. Ports 3000 and 5000 are available
