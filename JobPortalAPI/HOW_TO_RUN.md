# ?? HOW TO RUN & VIEW SAMPLE DATA

## Step-by-Step Instructions

### Step 1: Run the Application

Open terminal in the project directory and run:

```bash
dotnet run --project JobPortalAPI
```

Or press **F5** in Visual Studio.

### Step 2: Watch the Console Output

You should see output like this:

```
? Admin user created successfully!
? Recruiter created: hr@techcorp.com
? Recruiter created: hr@innovatesoft.com
? Recruiter created: hr@startupzone.com
? Candidate created: john.doe@email.com
? Candidate created: jane.smith@email.com
? Candidate created: mike.johnson@email.com
? Candidate created: sarah.williams@email.com
? Candidate created: david.brown@email.com
? 3 company profiles created
? 5 candidate profiles created
? 8 education records created
? 18 skills created
? 6 jobs created
? 5 job requirements created
? 7 job applications created
? 2 interviews scheduled
? 20 mock interview questions seeded

========================================
? SAMPLE DATA SEEDED SUCCESSFULLY!
========================================

?? ADMIN CREDENTIALS:
Email: admin@jobportal.com
Password: Admin@123456
========================================
```

### Step 3: Access Swagger UI

Open your browser and go to:
```
https://localhost:7xxx/swagger
```
(Replace 7xxx with the actual port shown in console)

### Step 4: Login and Get Token

1. In Swagger, find **Auth ? POST /api/auth/login**
2. Click "Try it out"
3. Enter admin credentials:
```json
{
  "email": "admin@jobportal.com",
  "password": "Admin@123456"
}
```
4. Click "Execute"
5. **Copy the token from the response**

### Step 5: Authorize in Swagger

1. Click the green **"Authorize"** button at the top right
2. Enter: `Bearer YOUR_TOKEN_HERE`
3. Click "Authorize"
4. Click "Close"

### Step 6: Test the Endpoints

Now you can test any endpoint! Try these:

#### View All Users (Admin Only)
```
GET /api/admin/users
```

#### View All Jobs
```
GET /api/jobs
```

#### View Analytics
```
GET /api/admin/analytics
```

---

## ?? Verify Data in Database

### Using SQL Server Management Studio (SSMS):

1. Connect to: `(localdb)\mssqllocaldb`
2. Open database: `JobPortalDB`
3. Run these queries:

#### Check Users and Roles
```sql
SELECT 
    u.Email,
    r.Name as Role,
    u.IsActive
FROM AspNetUsers u
INNER JOIN AspNetUserRoles ur ON u.Id = ur.UserId
INNER JOIN AspNetRoles r ON ur.RoleId = r.Id
ORDER BY r.Name, u.Email
```

#### Check Companies
```sql
SELECT 
    c.CompanyName,
    c.Industry,
    c.Website,
    u.Email as RecruiterEmail
FROM CompanyProfiles c
INNER JOIN AspNetUsers u ON c.UserId = u.Id
```

#### Check Candidates
```sql
SELECT 
    cp.FullName,
    cp.Age,
    u.Email,
    (SELECT COUNT(*) FROM Educations WHERE CandidateProfileId = cp.Id) as EducationCount,
    (SELECT COUNT(*) FROM Skills WHERE CandidateProfileId = cp.Id) as SkillCount,
    (SELECT COUNT(*) FROM JobApplications WHERE CandidateProfileId = cp.Id) as ApplicationCount
FROM CandidateProfiles cp
INNER JOIN AspNetUsers u ON cp.UserId = u.Id
ORDER BY cp.FullName
```

#### Check Jobs with Applications
```sql
SELECT 
    j.Title,
    c.CompanyName,
    j.Location,
    j.MinSalary,
    j.MaxSalary,
    (SELECT COUNT(*) FROM JobApplications WHERE JobId = j.Id) as ApplicationCount,
    j.IsActive
FROM Jobs j
INNER JOIN CompanyProfiles c ON j.CompanyProfileId = c.Id
ORDER BY c.CompanyName, j.Title
```

#### Check Applications with Status
```sql
SELECT 
    cp.FullName as Candidate,
    j.Title as Job,
    company.CompanyName,
    CASE ja.Status
        WHEN 0 THEN 'Applied'
        WHEN 1 THEN 'Shortlisted'
        WHEN 2 THEN 'Interview Scheduled'
        WHEN 3 THEN 'Rejected'
        WHEN 4 THEN 'Accepted'
    END as Status,
    ja.AppliedDate
FROM JobApplications ja
INNER JOIN CandidateProfiles cp ON ja.CandidateProfileId = cp.Id
INNER JOIN Jobs j ON ja.JobId = j.Id
INNER JOIN CompanyProfiles company ON j.CompanyProfileId = company.Id
ORDER BY ja.AppliedDate DESC
```

#### Check Interviews
```sql
SELECT 
    cp.FullName as Candidate,
    j.Title as Job,
    i.ScheduledTime,
    i.MeetingLink,
    CASE i.Type
        WHEN 0 THEN 'Mock'
        WHEN 1 THEN 'Real'
    END as Type,
    CASE i.Status
        WHEN 0 THEN 'Scheduled'
        WHEN 1 THEN 'Completed'
        WHEN 2 THEN 'Cancelled'
        WHEN 3 THEN 'NoShow'
    END as Status
FROM Interviews i
INNER JOIN JobApplications ja ON i.ApplicationId = ja.Id
INNER JOIN CandidateProfiles cp ON ja.CandidateProfileId = cp.Id
INNER JOIN Jobs j ON ja.JobId = j.Id
ORDER BY i.ScheduledTime
```

---

## ?? Sample API Calls

### 1. Login as Different Users

**Admin:**
```json
POST /api/auth/login
{
  "email": "admin@jobportal.com",
  "password": "Admin@123456"
}
```

**Recruiter:**
```json
POST /api/auth/login
{
  "email": "hr@techcorp.com",
  "password": "Recruiter@123456"
}
```

**Candidate:**
```json
POST /api/auth/login
{
  "email": "john.doe@email.com",
  "password": "Candidate@123456"
}
```

### 2. View Candidate Profile (After logging in as candidate)
```
GET /api/candidates/profile
```

### 3. View Company's Jobs (After logging in as recruiter)
```
GET /api/jobs/my-jobs
```

### 4. View Job Applications (After logging in as recruiter)
```
GET /api/applications/job/1
```

### 5. View My Applications (After logging in as candidate)
```
GET /api/applications/my-applications
```

### 6. Get Mock Interview Questions (After logging in as candidate)
```
GET /api/interviews/mock-questions?count=5
```

---

## ?? Testing Business Rules

### Test 1: Qualification-Based Application

**Login as:** `john.doe@email.com`

**Verify:** He can view eligible jobs that match his qualifications
```
GET /api/jobs/eligible
```

**Expected:** Only jobs where he meets the educational requirements

### Test 2: Interview Scheduling Restriction

**Login as:** `hr@techcorp.com`

**Try to schedule interview for "Applied" application (should fail):**
```json
POST /api/interviews
{
  "applicationId": 4,
  "scheduledTime": "2024-03-01T10:00:00Z",
  "meetingLink": "https://meet.google.com/xxx",
  "type": 1
}
```

**Expected:** Error - "Interviews can only be scheduled for shortlisted candidates"

**First update to Shortlisted:**
```json
PUT /api/applications/4/status
{
  "status": 1
}
```

**Then schedule interview (should succeed):**
```json
POST /api/interviews
{
  "applicationId": 4,
  "scheduledTime": "2024-03-01T10:00:00Z",
  "meetingLink": "https://meet.google.com/xxx",
  "type": 1
}
```

---

## ?? Re-run Data Seeding

If you need to clear and re-seed:

### Option 1: Drop and Recreate Database
```bash
dotnet ef database drop --project JobPortalAPI --force
dotnet run --project JobPortalAPI
```

### Option 2: Comment Out Seeding (after first run)

Edit `Program.cs` and comment out:
```csharp
// await SampleDataSeeder.SeedAllDataAsync(context, userManager, roleManager);
```

---

## ? Verification Checklist

After running the application, verify:

- [ ] Console shows "SAMPLE DATA SEEDED SUCCESSFULLY!"
- [ ] Admin credentials are displayed in console
- [ ] Swagger UI loads successfully
- [ ] Can login with admin credentials
- [ ] GET /api/admin/users returns 9 users
- [ ] GET /api/jobs returns 6 jobs
- [ ] Database has all tables with data

---

## ?? Troubleshooting

### Issue: Seeding errors in console
**Solution:** Check connection string in `appsettings.json`

### Issue: "Users already exist" messages
**Solution:** This is normal if you've run the app before. Data won't duplicate.

### Issue: Can't login
**Solution:** 
1. Verify database has users: Run SQL query above
2. Check password matches exactly: `Admin@123456`
3. Check email is correct (lowercase)

### Issue: 401 Unauthorized
**Solution:**
1. Get fresh token by logging in again
2. Make sure you clicked "Authorize" in Swagger
3. Token format must be: `Bearer YOUR_TOKEN`

---

## ?? Additional Resources

- **SAMPLE_DATA_CREDENTIALS.md** - All login credentials
- **QUICK_REFERENCE.md** - Quick lookup for credentials
- **API_TESTING_GUIDE.md** - Comprehensive testing scenarios
- **README.md** - Full project documentation

---

**?? You're all set! Start the application and explore the sample data!**

```bash
dotnet run --project JobPortalAPI
```

Then login with:
- Email: `admin@jobportal.com`
- Password: `Admin@123456`
