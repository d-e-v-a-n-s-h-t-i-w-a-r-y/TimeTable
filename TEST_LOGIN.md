# Testing Login Issue

## Steps to Debug

1. **Restart Backend Server**
   ```powershell
   cd C:\Users\devom\TTable\backend
   # Stop current server (Ctrl+C)
   npm run dev
   ```

2. **Check Backend Logs**
   When you try to login, check the backend console for:
   - "Login attempt with non-existent email"
   - "Invalid password attempt"
   - "User [email] logged in successfully"
   - Any error messages

3. **Test Login with curl** (in a new terminal)
   ```powershell
   curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@timetable.com\",\"password\":\"admin123\"}"
   ```

4. **Check Browser Network Tab**
   - Open DevTools (F12)
   - Go to Network tab
   - Try to login
   - Check the `/api/auth/login` request:
     - Request payload
     - Response status
     - Response body

5. **Verify Backend is Running**
   - Check: http://localhost:5000/health
   - Should return: `{"status":"ok","timestamp":"..."}`

## Common Issues

1. **Backend not restarted** - Restart after seed
2. **CORS issue** - Check backend CORS config
3. **Request format** - Check if email/password are being sent correctly
4. **Rate limiting** - Too many failed attempts (wait 15 min or restart backend)

## Expected Behavior

- User exists: ✓ (verified)
- Password hash exists: ✓ (verified)  
- Password comparison works: ✓ (verified)
- User is active: ✓ (verified)

The issue is likely:
- Backend needs restart
- Request not reaching backend
- CORS blocking request
- Rate limiting triggered
