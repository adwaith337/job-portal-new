# Quick Start Guide - Job Portal API

## Prerequisites
- .NET 8 SDK
- SQL Server (LocalDB or full instance)
- Visual Studio 2022 or VS Code
- Postman or similar API testing tool (optional)

## Step 1: Database Setup

### Option A: Using Entity Framework Migrations

1. Open Package Manager Console in Visual Studio or terminal
2. Run the following commands:

```bash
# Add migration
dotnet ef migrations add InitialCreate --project JobPortalAPI

# Update database
dotnet ef database update --project JobPortalAPI
```

### Option B: Using SQL Server Management Studio

The database will be created automatically when you first run the application if auto-migrations are enabled.

## Step 2: Update Connection String (Optional)

Edit `appsettings.json` if you're not using LocalDB:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER_NAME;Database=JobPortalDB;Trusted_Connection=true"
  }
}
```

## Step 3: Run the Application

```bash
dotnet run --project JobPortalAPI
```

Or press F5 in Visual Studio.

The API will start at: `https://localhost:7xxx` (check console output)

## Step 4: Access Swagger UI

Open your browser and navigate to:
```
https://localhost:7xxx/swagger
```

## Step 5: Test the API Flow

### A. Register Admin User

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "admin@jobportal.com",
  "password": "Admin@123",
  "role": "Admin"
}
```

### B. Register Recruiter

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "hr@techcorp.com",
  "password": "Recruiter@123",
  "role": "Recruiter"
}
```

### C. Register Candidate

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "john.doe@email.com",
  "password": "Candidate@123",
  "role": "Candidate"
}
```

### D. Login as Candidate

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john.doe@email.com",
  "password": "Candidate@123"
}
```

**Copy the token from response!**

### E. Authorize in Swagger

1. Click the green "Authorize" button at the top right
2. Enter: `Bearer YOUR_TOKEN_HERE`
3. Click "Authorize"

### F. Create Candidate Profile

```http
POST /api/candidates/profile
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "fullName": "John Doe",
  "age": 25,
  "address": "123 Main St, City, State",
  "resumeUrl": "https://example.com/resume.pdf"
}
```

### G. Add Education

```http
POST /api/candidates/education
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "degree": "Bachelor",
  "fieldOfStudy": "Computer Science",
  "institution": "University of Technology",
  "yearOfCompletion": 2023,
  "cgpa": 8.5
}
```

### H. Add Skills

```http
POST /api/candidates/skills
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "skillName": "C#",
  "proficiencyLevel": "Advanced"
}
```

### I. Login as Recruiter

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "hr@techcorp.com",
  "password": "Recruiter@123"
}
```

### J. Create Company Profile

```http
POST /api/companies/profile
Authorization: Bearer RECRUITER_TOKEN
Content-Type: application/json

{
  "companyName": "Tech Corp Inc.",
  "description": "Leading technology company",
  "website": "https://techcorp.com",
  "industry": "Information Technology",
  "logoUrl": "https://techcorp.com/logo.png"
}
```

### K. Post a Job

```http
POST /api/jobs
Authorization: Bearer RECRUITER_TOKEN
Content-Type: application/json

{
  "title": "Senior .NET Developer",
  "description": "We are looking for an experienced .NET developer...",
  "requirements": "5+ years experience with C# and ASP.NET Core",
  "minSalary": 80000,
  "maxSalary": 120000,
  "location": "New York, NY",
  "expiryDate": "2024-12-31T00:00:00Z",
  "jobRequirements": [
    {
      "degree": "Bachelor",
      "fieldOfStudy": "Computer Science",
      "minYearOfCompletion": 2020,
      "minCGPA": 7.0
    }
  ]
}
```

### L. View Eligible Jobs (as Candidate)

```http
GET /api/jobs/eligible
Authorization: Bearer CANDIDATE_TOKEN
```

This will return only jobs that match the candidate's qualifications!

### M. Apply for Job

```http
POST /api/applications
Authorization: Bearer CANDIDATE_TOKEN
Content-Type: application/json

{
  "jobId": 1,
  "coverLetter": "I am very interested in this position..."
}
```

**Note**: This will only work if the candidate meets the job requirements!

### N. View Applications (as Recruiter)

```http
GET /api/applications/job/1
Authorization: Bearer RECRUITER_TOKEN
```

### O. Update Application Status to Shortlisted

```http
PUT /api/applications/1/status
Authorization: Bearer RECRUITER_TOKEN
Content-Type: application/json

{
  "status": 2
}
```

**Application Status Enum**:
- 0 = Applied
- 1 = Shortlisted
- 2 = InterviewScheduled
- 3 = Rejected
- 4 = Accepted

### P. Schedule Interview

```http
POST /api/interviews
Authorization: Bearer RECRUITER_TOKEN
Content-Type: application/json

{
  "applicationId": 1,
  "scheduledTime": "2024-02-15T10:00:00Z",
  "meetingLink": "https://meet.google.com/abc-defg-hij",
  "type": 1
}
```

**Interview Type**:
- 0 = Mock
- 1 = Real

**Note**: This will only work if the application status is "Shortlisted"!

### Q. Get Mock Interview Questions (as Candidate)

```http
GET /api/interviews/mock-questions?count=5
Authorization: Bearer CANDIDATE_TOKEN
```

## Common Errors and Solutions

### Error: "Profile not found"
**Solution**: Create your profile first using the appropriate endpoint:
- Candidates: `POST /api/candidates/profile`
- Recruiters: `POST /api/companies/profile`

### Error: "You do not meet the educational requirements"
**Solution**: Add education credentials that match the job requirements using `POST /api/candidates/education`

### Error: "Interviews can only be scheduled for shortlisted candidates"
**Solution**: First update the application status to "Shortlisted" (status: 1) using `PUT /api/applications/{id}/status`

### Error: "Unauthorized"
**Solution**: 
1. Make sure you're logged in
2. Copy the token from the login response
3. Add it to the Authorization header: `Bearer YOUR_TOKEN`
4. In Swagger, click "Authorize" and enter the token

## Database Connection Troubleshooting

### Can't connect to LocalDB?

Try updating your connection string to:
```json
"Server=(localdb)\\MSSQLLocalDB;Database=JobPortalDB;Trusted_Connection=true"
```

### Using SQL Server instead of LocalDB?

```json
"Server=localhost;Database=JobPortalDB;User Id=sa;Password=YourPassword;TrustServerCertificate=true"
```

## Roles Summary

| Role | Can Do |
|------|--------|
| **Candidate** | Create profile, add education/skills, view jobs, apply for jobs, view mock questions |
| **Recruiter** | Create company profile, post jobs, view applications, update status, schedule interviews |
| **Admin** | View all users, activate/deactivate accounts, delete users, view analytics |

## Testing Checklist

- [ ] Can register users with different roles
- [ ] Can login and receive JWT token
- [ ] Candidate can create profile with education
- [ ] Recruiter can create company profile
- [ ] Recruiter can post jobs with requirements
- [ ] Candidate can only see eligible jobs
- [ ] Candidate cannot apply for jobs without matching qualifications
- [ ] Recruiter can update application status
- [ ] Interview can only be scheduled for shortlisted candidates
- [ ] Mock questions are randomized
- [ ] Admin can view and manage users

## Need Help?

Check the main README.md for detailed API documentation and architecture overview.

---

**Happy Testing! ??**
