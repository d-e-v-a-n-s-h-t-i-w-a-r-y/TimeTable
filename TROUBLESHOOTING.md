# Troubleshooting Guide - 500 Errors

## Common Issues and Solutions

### 1. MongoDB Connection Error

**Symptoms**: All API calls return 500 errors

**Solution**:
1. Check if MongoDB is running:
   ```powershell
   # Check MongoDB service
   Get-Service MongoDB
   
   # Or if using Docker
   docker ps
   ```

2. Verify `.env` file has correct `MONGO_URI`:
   ```
   MONGO_URI=mongodb://localhost:27017/timetable
   ```

3. Test MongoDB connection:
   ```powershell
   # If MongoDB is installed locally, try connecting
   mongosh mongodb://localhost:27017/timetable
   ```

4. If using Docker, start MongoDB:
   ```powershell
   docker run -d -p 27017:27017 --name timetable-mongo mongo:7
   ```

### 2. Missing Dependencies

**Symptoms**: Module not found errors

**Solution**:
```powershell
cd backend
npm install
```

### 3. Logs Directory Missing

**Symptoms**: Winston logger errors

**Solution**: Already fixed - logs directory is auto-created now

### 4. Check Backend Server Logs

**View error logs**:
```powershell
cd backend
Get-Content logs\error.log -Tail 50
```

**View combined logs**:
```powershell
cd backend
Get-Content logs\combined.log -Tail 50
```

### 5. Restart Backend Server

After fixing issues, restart the backend:
```powershell
# Stop the server (Ctrl+C)
# Then restart
cd backend
npm run dev
```

### 6. Verify Environment Variables

Check `.env` file exists and has all required variables:
```powershell
cd backend
Get-Content .env
```

### 7. Test Backend Health Endpoint

```powershell
# Should return: {"status":"ok","timestamp":"..."}
curl http://localhost:5000/health
```

Or open in browser: http://localhost:5000/health

### 8. Check Frontend API Configuration

Verify `frontend/src/services/api.ts` has correct API URL:
```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
```

### 9. CORS Issues

If you see CORS errors, check:
- Backend `.env` has: `FRONTEND_URL=http://localhost:3000`
- Frontend is running on port 3000
- Backend CORS middleware is configured correctly

### 10. Database Not Seeded

If you get "not found" errors, seed the database:
```powershell
cd backend
npm run seed
```

## Quick Diagnostic Commands

```powershell
# 1. Check MongoDB
Get-Service MongoDB
# OR
docker ps | findstr mongo

# 2. Check backend is running
netstat -ano | findstr :5000

# 3. Check frontend is running
netstat -ano | findstr :3000

# 4. View backend logs
cd backend
Get-Content logs\error.log -Tail 20

# 5. Test backend health
curl http://localhost:5000/health
```

## Still Having Issues?

1. **Check backend console output** - Look for error messages when starting
2. **Check browser console** - Open DevTools (F12) and check Network tab
3. **Check backend logs** - `backend/logs/error.log`
4. **Verify MongoDB connection** - Try connecting with `mongosh`

## Common Error Messages

| Error | Solution |
|-------|----------|
| `MongoDB connection error` | Start MongoDB or check MONGO_URI |
| `Module not found` | Run `npm install` in backend |
| `Cannot read property` | Check if data exists in database |
| `ValidationError` | Check request body format |
| `401 Unauthorized` | Check JWT token in request headers |
| `404 Not Found` | Check API route and method |

## Need More Help?

1. Check the backend console for detailed error messages
2. Review `backend/logs/error.log` for stack traces
3. Verify all environment variables are set correctly
4. Ensure MongoDB is running and accessible
