# ?? Refresh Token Fix

## ? Issue Fixed

The refresh token was NULL for seeded users because they were created directly in the database without going through the authentication flow. This has been fixed!

---

## ?? What Changed

### Before:
Users were created without refresh tokens:
```csharp
var user = new ApplicationUser
{
    UserName = email,
    Email = email,
    EmailConfirmed = true,
    IsActive = true
    // ? No refresh token!
};
```

### After:
Users are now created WITH refresh tokens:
```csharp
var user = new ApplicationUser
{
    UserName = email,
    Email = email,
    EmailConfirmed = true,
    IsActive = true,
    RefreshToken = GenerateRefreshToken(),              // ? Added
    RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7) // ? Added
};
```

---

## ?? How to Apply the Fix

### Option 1: Recreate Database (Recommended - Clean Slate)

1. **Drop the existing database:**
   ```bash
   dotnet ef database drop --project JobPortalAPI --force
   ```

2. **Run migrations again:**
   ```bash
   dotnet ef database update --project JobPortalAPI
   ```

3. **Start the application:**
   ```bash
   dotnet run --project JobPortalAPI
   ```

4. **All users will be created with refresh tokens!**

---

### Option 2: Update Existing Users (Keep Current Data)

If you have custom data you want to keep, just **restart the application**:

```bash
# Stop the current app (Ctrl+C)
# Then restart:
dotnet run --project JobPortalAPI
```

The seeder now has logic to **update existing users** with refresh tokens:
```csharp
if (string.IsNullOrEmpty(existing.RefreshToken))
{
    existing.RefreshToken = GenerateRefreshToken();
    existing.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
    await userManager.UpdateAsync(existing);
}
```

---

### Option 3: Login via API (Auto-generates token)

Simply login with any user through the API, and the refresh token will be automatically generated:

```http
POST https://localhost:7000/api/auth/login
Content-Type: application/json

{
  "email": "admin@jobportal.com",
  "password": "Admin@123456"
}
```

**Response will include:**
```json
{
  "token": "eyJhbGci...",
  "refreshToken": "base64string...",  // ? This will be stored in DB
  "email": "admin@jobportal.com",
  "role": "Admin",
  "expiration": "2024-02-11T12:00:00Z"
}
```

---

## ? Verification

### Check Database:

Run this SQL query to verify refresh tokens are set:

```sql
SELECT 
    Email,
    RefreshToken,
    RefreshTokenExpiryTime,
    IsActive
FROM AspNetUsers
WHERE RefreshToken IS NOT NULL
ORDER BY Email
```

**Expected Result:**
- All 9 users should have RefreshToken values
- RefreshTokenExpiryTime should be ~7 days from now

---

### Check via API:

1. **Login with admin:**
```http
POST /api/auth/login
{
  "email": "admin@jobportal.com",
  "password": "Admin@123456"
}
```

2. **Response should include refreshToken:**
```json
{
  "token": "...",
  "refreshToken": "vT8X9mK3...",  // ? Present
  "email": "admin@jobportal.com",
  "role": "Admin",
  "expiration": "2024-02-11T12:00:00Z"
}
```

3. **Test refresh token:**
```http
POST /api/auth/refresh-token
{
  "token": "your-expired-token",
  "refreshToken": "vT8X9mK3..."
}
```

**Expected:** New tokens returned successfully!

---

## ?? Important Notes

### ? New Users:
- All newly created users (via registration or seeding) will automatically have refresh tokens

### ? Existing Users:
- Will be updated with refresh tokens on next application restart
- OR will get refresh tokens when they login

### ? Token Expiry:
- **Access Token:** 2 hours
- **Refresh Token:** 7 days

### ?? Token Rotation:
- Every time you use refresh token endpoint, you get NEW tokens
- Old refresh token is invalidated
- This is a security best practice

---

## ?? Troubleshooting

### Issue: "Invalid or expired refresh token"
**Solutions:**
1. Login again to get fresh tokens
2. Restart the app if you just updated the code
3. Check token hasn't expired (7 days)

### Issue: RefreshToken still NULL in database
**Solutions:**
1. Make sure you **restarted the app** after code changes
2. Try dropping and recreating database (Option 1)
3. Login via API to force generation

### Issue: Can't login
**Solutions:**
1. Verify user exists: Check AspNetUsers table
2. Verify password is correct
3. Check user IsActive = true

---

## ?? Refresh Token Flow

```
???????????????????????????????????????????????????
? 1. User Registers/Logs In                      ?
?    ?                                            ?
? 2. System generates:                            ?
?    • Access Token (JWT) - expires in 2 hours   ?
?    • Refresh Token - expires in 7 days         ?
?    ?                                            ?
? 3. Both tokens stored in database               ?
?    • User.RefreshToken                         ?
?    • User.RefreshTokenExpiryTime               ?
?    ?                                            ?
? 4. Frontend stores both tokens                  ?
?    ?                                            ?
? 5. Access token expires (after 2 hours)         ?
?    ?                                            ?
? 6. Frontend calls /refresh-token endpoint       ?
?    with old access token + refresh token        ?
?    ?                                            ?
? 7. Backend validates refresh token              ?
?    ?                                            ?
? 8. Generate new pair of tokens                  ?
?    • New Access Token                          ?
?    • New Refresh Token (rotation)              ?
?    ?                                            ?
? 9. Old refresh token invalidated               ?
?    ?                                            ?
?10. User continues with new tokens              ?
???????????????????????????????????????????????????
```

---

## ?? Testing Complete Flow

### Step 1: Login
```http
POST /api/auth/login
{
  "email": "admin@jobportal.com",
  "password": "Admin@123456"
}
```

**Save the response:**
```json
{
  "token": "ACCESS_TOKEN_HERE",
  "refreshToken": "REFRESH_TOKEN_HERE",
  "email": "admin@jobportal.com",
  "role": "Admin",
  "expiration": "2024-02-11T14:00:00Z"
}
```

### Step 2: Use Access Token
```http
GET /api/admin/users
Authorization: Bearer ACCESS_TOKEN_HERE
```

**Expected:** Success! ?

### Step 3: Test Refresh (when token expires)
```http
POST /api/auth/refresh-token
{
  "token": "ACCESS_TOKEN_HERE",
  "refreshToken": "REFRESH_TOKEN_HERE"
}
```

**Expected:** New tokens returned! ?

---

## ?? Security Benefits

### ? Token Rotation
- Each refresh generates NEW tokens
- Old tokens become invalid
- Prevents token replay attacks

### ? Short-lived Access Tokens
- 2 hours only
- Limits exposure if token is stolen

### ? Long-lived Refresh Tokens
- 7 days
- Better user experience
- Can be revoked if compromised

### ? Server-side Storage
- Refresh tokens stored in database
- Can be invalidated server-side
- Admin can revoke access

---

## ?? Related Documentation

- **CORS_FIX_GUIDE.md** - For frontend integration
- **API_TESTING_GUIDE.md** - Complete API testing
- **SAMPLE_DATA_CREDENTIALS.md** - All login credentials

---

## ? Summary

**What to do:**
1. Restart your application (to update existing users)
2. OR drop and recreate database (for clean slate)
3. All users will now have refresh tokens!

**All set!** ??

Your refresh token issue is now completely fixed. All users (new and existing) will have valid refresh tokens.

---

_Need help? See **HOW_TO_RUN.md** for complete setup guide._
