# ?? CORS FIX - Frontend Integration Guide

## ? Issue Fixed

The CORS (Cross-Origin Resource Sharing) error has been resolved. Your frontend can now successfully communicate with the backend API.

---

## ?? What Changed

### Before (Problematic):
```csharp
policy.AllowAnyOrigin()
      .AllowAnyMethod()
      .AllowAnyHeader();
```

### After (Fixed):
```csharp
policy.WithOrigins(
        "http://localhost:3000",   // React default
        "http://localhost:4200",   // Angular default
        "http://localhost:5173",   // Vite default
        "http://localhost:8080",   // Vue default
        "https://localhost:3000",
        "https://localhost:4200",
        "https://localhost:5173",
        "https://localhost:8080"
      )
      .AllowAnyMethod()
      .AllowAnyHeader()
      .AllowCredentials();
```

---

## ?? Supported Frontend Origins

The API now accepts requests from these common development ports:

| Framework | Port | Protocol |
|-----------|------|----------|
| **React** | 3000 | HTTP & HTTPS |
| **Angular** | 4200 | HTTP & HTTPS |
| **Vite (React/Vue)** | 5173 | HTTP & HTTPS |
| **Vue.js** | 8080 | HTTP & HTTPS |

---

## ?? How to Apply Changes

### ?? IMPORTANT: You need to restart the application!

Since the app is currently running, you have two options:

### Option 1: Stop and Restart (Recommended)
1. **Stop the application** (Ctrl+C in terminal or Stop in Visual Studio)
2. **Run it again:**
   ```bash
   dotnet run --project JobPortalAPI
   ```

### Option 2: Hot Reload (If Available)
- Visual Studio: Press `Ctrl+Alt+F5` or click "Hot Reload"
- .NET CLI: Changes may auto-reload if `dotnet watch run` was used

---

## ?? Test the Fix

### From Your Frontend:

**JavaScript/TypeScript Example:**
```javascript
// Register
fetch('https://localhost:7000/api/auth/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'Test@123456',
    role: 'Candidate'
  })
})
.then(response => response.json())
.then(data => console.log('Success:', data))
.catch(error => console.error('Error:', error));
```

**Axios Example:**
```javascript
import axios from 'axios';

axios.post('https://localhost:7000/api/auth/register', {
  email: 'test@example.com',
  password: 'Test@123456',
  role: 'Candidate'
})
.then(response => {
  console.log('Success:', response.data);
})
.catch(error => {
  console.error('Error:', error);
});
```

---

## ?? HTTPS Certificate Issue?

If you get SSL/Certificate errors, you may need to trust the development certificate:

### Windows:
```bash
dotnet dev-certs https --trust
```

### macOS/Linux:
```bash
dotnet dev-certs https --clean
dotnet dev-certs https --trust
```

---

## ?? Adding Custom Origins

If your frontend runs on a different port, add it to `Program.cs`:

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.WithOrigins(
                "http://localhost:3000",
                "http://localhost:4200",
                "http://localhost:5173",
                "http://localhost:8080",
                "http://localhost:YOUR_PORT",  // ? Add your port here
                // HTTPS versions
                "https://localhost:3000",
                "https://localhost:4200",
                "https://localhost:5173",
                "https://localhost:8080",
                "https://localhost:YOUR_PORT"  // ? Add HTTPS version too
              )
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});
```

---

## ?? Verify CORS is Working

### Check Browser Console

After restarting the API, your browser console should **NOT** show:
```
? Cross-Origin Request Blocked: The Same Origin Policy disallows...
```

Instead, you should see successful requests:
```
? POST https://localhost:7000/api/auth/register 200 OK
```

### Check Network Tab

1. Open Browser Developer Tools (F12)
2. Go to **Network** tab
3. Make a request from your frontend
4. Check the response headers for:
   ```
   Access-Control-Allow-Origin: http://localhost:3000
   Access-Control-Allow-Credentials: true
   ```

---

## ?? Important Notes

### ? What the Fix Enables:
- Frontend can call backend API
- Credentials (cookies, auth headers) are allowed
- All HTTP methods supported (GET, POST, PUT, DELETE, etc.)
- Custom headers are allowed

### ?? Security Notes:
- This configuration is for **DEVELOPMENT** only
- For **PRODUCTION**, specify exact origins:
  ```csharp
  policy.WithOrigins("https://yourdomain.com")
  ```
- Never use `AllowAnyOrigin()` with `AllowCredentials()`

---

## ?? Still Having Issues?

### Issue: CORS error persists
**Solution:** 
1. Make sure you **restarted the API**
2. Clear browser cache (Ctrl+Shift+Delete)
3. Try in incognito/private window

### Issue: 401 Unauthorized
**Solution:** This is different from CORS
- You need to login first
- Add JWT token to Authorization header:
  ```javascript
  headers: {
    'Authorization': `Bearer ${token}`
  }
  ```

### Issue: Different port
**Solution:** Add your frontend port to the origins list in `Program.cs`

### Issue: Certificate errors
**Solution:** Trust the development certificate:
```bash
dotnet dev-certs https --trust
```

---

## ?? CORS Flow Diagram

```
Frontend (localhost:3000)
     |
     | 1. OPTIONS request (preflight)
     ?
Backend (localhost:7000)
     |
     | 2. Response with CORS headers
     ?
Frontend
     |
     | 3. Actual POST/GET request
     ?
Backend
     |
     | 4. Response with data
     ?
Frontend (Success! ?)
```

---

## ?? Quick Checklist

- [ ] Stopped the running API
- [ ] Restarted the API (`dotnet run`)
- [ ] Frontend port matches one in the origins list
- [ ] Browser cache cleared
- [ ] Tested API call from frontend
- [ ] No CORS errors in browser console
- [ ] API responds with 200/201 status

---

## ?? Common API Endpoints for Frontend

```javascript
// Base URL
const API_URL = 'https://localhost:7000/api';

// Auth endpoints
POST   ${API_URL}/auth/register
POST   ${API_URL}/auth/login
POST   ${API_URL}/auth/refresh-token

// Job endpoints
GET    ${API_URL}/jobs
GET    ${API_URL}/jobs/{id}
POST   ${API_URL}/jobs              // Requires Recruiter role
PUT    ${API_URL}/jobs/{id}         // Requires Recruiter role

// Candidate endpoints
GET    ${API_URL}/candidates/profile
POST   ${API_URL}/candidates/profile
PUT    ${API_URL}/candidates/profile

// Application endpoints
POST   ${API_URL}/applications
GET    ${API_URL}/applications/my-applications
```

---

## ? Example Frontend Integration

### React Example with Axios:

```javascript
// api.js
import axios from 'axios';

const API = axios.create({
  baseURL: 'https://localhost:7000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important for CORS with credentials
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;

// Usage
import API from './api';

// Register
const register = async (email, password, role) => {
  const response = await API.post('/auth/register', {
    email,
    password,
    role
  });
  return response.data;
};

// Login
const login = async (email, password) => {
  const response = await API.post('/auth/login', {
    email,
    password
  });
  localStorage.setItem('token', response.data.token);
  return response.data;
};
```

---

## ?? You're All Set!

**Remember:** 
1. ?? **Restart the API** for changes to take effect
2. ?? Trust the HTTPS certificate if needed
3. ? Verify your frontend port is in the allowed origins list

**CORS is now properly configured for development!** ??

---

_For more details on the API, see **API_TESTING_GUIDE.md**_
