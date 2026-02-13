# ?? Sample Data & Login Credentials

## Database Seeding

The database has been automatically seeded with comprehensive sample data when you run the application for the first time.

---

## ?? ADMIN CREDENTIALS

### Admin Account
```
Email:    admin@jobportal.com
Password: Admin@123456
Role:     Admin
```

**Admin Capabilities:**
- View all users
- Activate/Deactivate accounts
- Delete users
- View site analytics

---

## ?? RECRUITER ACCOUNTS

### Recruiter 1 - Tech Corp Inc.
```
Email:    hr@techcorp.com
Password: Recruiter@123456
Role:     Recruiter
Company:  Tech Corp Inc.
```

**Posted Jobs:**
- Senior .NET Developer ($90K - $130K) - San Francisco, CA
- Lead Software Architect ($150K - $200K) - San Francisco, CA

---

### Recruiter 2 - InnovateSoft Solutions
```
Email:    hr@innovatesoft.com
Password: Recruiter@123456
Role:     Recruiter
Company:  InnovateSoft Solutions
```

**Posted Jobs:**
- Full Stack Developer ($75K - $110K) - Austin, TX
- Machine Learning Engineer ($100K - $145K) - Austin, TX

---

### Recruiter 3 - StartupZone
```
Email:    hr@startupzone.com
Password: Recruiter@123456
Role:     Recruiter
Company:  StartupZone
```

**Posted Jobs:**
- Junior Software Developer ($60K - $80K) - Seattle, WA
- DevOps Engineer ($85K - $120K) - Seattle, WA

---

## ????? CANDIDATE ACCOUNTS

### Candidate 1 - John Doe
```
Email:    john.doe@email.com
Password: Candidate@123456
Role:     Candidate
```

**Profile:**
- Name: John Doe
- Age: 28
- Location: San Francisco, CA

**Education:**
- Bachelor's in Computer Science - Stanford University (2018) - CGPA: 8.5
- Master's in Software Engineering - MIT (2020) - CGPA: 9.0

**Skills:**
- C# (Expert)
- ASP.NET Core (Expert)
- SQL Server (Advanced)
- Azure (Advanced)

**Applications:**
- ? Senior .NET Developer - Status: Shortlisted
- ? Lead Software Architect - Status: Interview Scheduled (Has scheduled interview)

---

### Candidate 2 - Jane Smith
```
Email:    jane.smith@email.com
Password: Candidate@123456
Role:     Candidate
```

**Profile:**
- Name: Jane Smith
- Age: 26
- Location: Austin, TX

**Education:**
- Bachelor's in Information Technology - University of Texas (2020) - CGPA: 8.2

**Skills:**
- JavaScript (Advanced)
- React (Advanced)
- Node.js (Intermediate)

**Applications:**
- ? Full Stack Developer - Status: Shortlisted (Ready for interview scheduling)

---

### Candidate 3 - Mike Johnson
```
Email:    mike.johnson@email.com
Password: Candidate@123456
Role:     Candidate
```

**Profile:**
- Name: Mike Johnson
- Age: 30
- Location: Seattle, WA

**Education:**
- Bachelor's in Computer Science - University of Washington (2015) - CGPA: 7.8
- Master's in Data Science - Carnegie Mellon (2017) - CGPA: 8.7

**Skills:**
- Python (Expert)
- Machine Learning (Advanced)
- TensorFlow (Advanced)

**Applications:**
- ? Machine Learning Engineer - Status: Applied

---

### Candidate 4 - Sarah Williams
```
Email:    sarah.williams@email.com
Password: Candidate@123456
Role:     Candidate
```

**Profile:**
- Name: Sarah Williams
- Age: 25
- Location: New York, NY

**Education:**
- Bachelor's in Computer Science - Columbia University (2021) - CGPA: 9.2

**Skills:**
- Java (Advanced)
- Spring Boot (Advanced)
- Docker (Intermediate)

**Applications:**
- ? Junior Software Developer - Status: Applied

---

### Candidate 5 - David Brown
```
Email:    david.brown@email.com
Password: Candidate@123456
Role:     Candidate
```

**Profile:**
- Name: David Brown
- Age: 32
- Location: Boston, MA

**Education:**
- Bachelor's in Computer Engineering - Harvard University (2012) - CGPA: 8.9
- PhD in Artificial Intelligence - Stanford University (2018) - CGPA: 9.5

**Skills:**
- C# (Expert)
- System Design (Expert)
- Microservices (Expert)
- Kubernetes (Advanced)

**Applications:**
- ? Lead Software Architect - Status: Accepted ?
- ? Senior .NET Developer - Status: Rejected

---

## ?? Database Statistics

### Users: 9 Total
- 1 Admin
- 3 Recruiters
- 5 Candidates

### Companies: 3
- Tech Corp Inc.
- InnovateSoft Solutions
- StartupZone

### Jobs: 6 Active Positions
- Salary Range: $60K - $200K
- Locations: San Francisco, Austin, Seattle

### Candidate Profiles: 5
- Total Education Records: 8
- Total Skills: 18

### Job Applications: 7
- Applied: 3
- Shortlisted: 2
- Interview Scheduled: 1
- Accepted: 1
- Rejected: 1

### Interviews: 2 Scheduled
- John Doe - Lead Software Architect (Upcoming)
- Jane Smith - Full Stack Developer (Upcoming)

### Mock Interview Questions: 20
- Categories: HR, Technical, Behavioral
- Difficulty: Easy, Medium, Hard

---

## ?? Quick Start Testing

### 1. Login as Admin
```http
POST /api/auth/login
{
  "email": "admin@jobportal.com",
  "password": "Admin@123456"
}
```

### 2. Login as Recruiter (Tech Corp)
```http
POST /api/auth/login
{
  "email": "hr@techcorp.com",
  "password": "Recruiter@123456"
}
```

### 3. Login as Candidate (John Doe)
```http
POST /api/auth/login
{
  "email": "john.doe@email.com",
  "password": "Candidate@123456"
}
```

---

## ?? Testing Scenarios

### Scenario 1: Recruiter Workflow
1. Login as `hr@techcorp.com`
2. View your posted jobs: `GET /api/jobs/my-jobs`
3. View applications: `GET /api/applications/job/1`
4. Shortlist a candidate: `PUT /api/applications/{id}/status`
5. Schedule interview: `POST /api/interviews`

### Scenario 2: Candidate Workflow
1. Login as `john.doe@email.com`
2. View profile: `GET /api/candidates/profile`
3. View eligible jobs: `GET /api/jobs/eligible`
4. View applications: `GET /api/applications/my-applications`
5. Check interviews: `GET /api/interviews/my-interviews`
6. Get mock questions: `GET /api/interviews/mock-questions?count=5`

### Scenario 3: Admin Workflow
1. Login as `admin@jobportal.com`
2. View all users: `GET /api/admin/users`
3. View analytics: `GET /api/admin/analytics`
4. Manage users: Activate/Deactivate/Delete

---

## ?? Important Notes

### Application Status Flow:
```
Applied ? Shortlisted ? Interview Scheduled ? Accepted/Rejected
```

### Business Rules Demonstrated:
1. ? **John Doe** can apply for Senior .NET Developer because he has:
   - Bachelor's in CS (Required: Bachelor's in CS)
   - CGPA 8.5 (Required: 7.5+)
   - Graduated 2018 (Required: 2018+)

2. ? **Interview Scheduling** only works for shortlisted candidates:
   - John's application is shortlisted ? Interview can be scheduled ?
   - Mike's application is "Applied" ? Cannot schedule interview ?

3. ? **Unique Applications**: Each candidate can only apply once per job

### Password Requirements:
- Minimum 6 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 digit
- Special characters optional

---

## ?? Re-seeding Data

If you want to re-seed the database:

1. **Option 1: Drop and recreate database**
```bash
dotnet ef database drop --project JobPortalAPI
dotnet ef database update --project JobPortalAPI
```

2. **Option 2: Comment out seeding in Program.cs**
```csharp
// await SampleDataSeeder.SeedAllDataAsync(context, userManager, roleManager);
```

---

## ?? Ready to Test!

All accounts are **active and ready to use**. Simply:

1. Start the application: `dotnet run --project JobPortalAPI`
2. Open Swagger: `https://localhost:7xxx/swagger`
3. Login with any of the credentials above
4. Copy the JWT token
5. Click "Authorize" in Swagger
6. Enter: `Bearer {your-token}`
7. Start testing! ??

---

## ?? Support

If you encounter any issues:
- Check that the database migration completed successfully
- Verify connection string in `appsettings.json`
- Look for the seeding success message in console output:
  ```
  ========================================
  ? SAMPLE DATA SEEDED SUCCESSFULLY!
  ========================================
  ```

---

**All credentials use the same password format for easy testing:** `{Role}@123456`

- Admin: `Admin@123456`
- Recruiters: `Recruiter@123456`
- Candidates: `Candidate@123456`

?? **Happy Testing!**
