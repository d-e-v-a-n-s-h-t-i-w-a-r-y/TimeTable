# Quick Fix for 401 Login Error

## The Issue
Backend logs show "Invalid password attempt" even though password is correct when tested directly.

## Possible Causes
1. Password has extra whitespace/characters from frontend
2. Password encoding issue
3. Request body parsing issue

## Immediate Steps

1. **Clear browser cache and localStorage:**
   - Open browser console (F12)
   - Run: `localStorage.clear()`
   - Refresh page

2. **Check what password is being sent:**
   - Open browser console
   - Try to login
   - Look for "Attempting login with:" log
   - Check the passwordLength value

3. **Check backend console:**
   - When you try to login, you should see:
     - "Login request body: { email: ..., hasPassword: true, passwordLength: 8 }"
     - "Attempting password verification"
     - "Password verification result"

4. **Try manual test:**
   - In browser console, run:
   ```javascript
   fetch('/api/auth/login', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ email: 'admin@timetable.com', password: 'admin123' })
   }).then(r => r.json()).then(console.log)
   ```

## If Still Failing

The backend will now log exactly what password it receives. Check the backend console for:
- passwordLength (should be 8 for "admin123")
- passwordType (should be "string")
- passwordPreview (should be "adm...")

This will help identify if the password is being modified during transmission.
