# API Testing Guide - Job Portal

## Complete Testing Workflow

This guide provides a step-by-step workflow to test all API features.

## Environment Setup

Create these variables in Postman:
- `baseUrl`: `https://localhost:7xxx` (replace with your port)
- `candidateToken`: (will be set after login)
- `recruiterToken`: (will be set after login)
- `adminToken`: (will be set after login)

## Testing Sequence

### Phase 1: User Registration & Authentication

#### 1.1 Register Admin
```http
POST {{baseUrl}}/api/auth/register
Content-Type: application/json

{
  "email": "admin@jobportal.com",
  "password": "Admin@123456",
  "role": "Admin"
}
```

**Expected**: 200 OK with token

#### 1.2 Register Recruiter
```http
POST {{baseUrl}}/api/auth/register
Content-Type: application/json

{
  "email": "hr@techcorp.com",
  "password": "Recruiter@123456",
  "role": "Recruiter"
}
```

#### 1.3 Register Candidate
```http
POST {{baseUrl}}/api/auth/register
Content-Type: application/json

{
  "email": "john.doe@email.com",
  "password": "Candidate@123456",
  "role": "Candidate"
}
```

#### 1.4 Login as Candidate
```http
POST {{baseUrl}}/api/auth/login
Content-Type: application/json

{
  "email": "john.doe@email.com",
  "password": "Candidate@123456"
}
```

**Save the token**: Set `candidateToken` variable

#### 1.5 Test Refresh Token
```http
POST {{baseUrl}}/api/auth/refresh-token
Content-Type: application/json

{
  "token": "{{candidateToken}}",
  "refreshToken": "REFRESH_TOKEN_FROM_LOGIN"
}
```

### Phase 2: Candidate Profile Setup

#### 2.1 Create Candidate Profile
```http
POST {{baseUrl}}/api/candidates/profile
Authorization: Bearer {{candidateToken}}
Content-Type: application/json

{
  "fullName": "John Doe",
  "age": 28,
  "address": "123 Tech Street, San Francisco, CA 94102",
  "resumeUrl": "https://example.com/resumes/john-doe.pdf"
}
```

**Expected**: 201 Created

#### 2.2 Get Candidate Profile
```http
GET {{baseUrl}}/api/candidates/profile
Authorization: Bearer {{candidateToken}}
```

#### 2.3 Add Education - Bachelor's
```http
POST {{baseUrl}}/api/candidates/education
Authorization: Bearer {{candidateToken}}
Content-Type: application/json

{
  "degree": "Bachelor",
  "fieldOfStudy": "Computer Science",
  "institution": "Stanford University",
  "yearOfCompletion": 2020,
  "cgpa": 8.5
}
```

#### 2.4 Add Education - Master's
```http
POST {{baseUrl}}/api/candidates/education
Authorization: Bearer {{candidateToken}}
Content-Type: application/json

{
  "degree": "Master",
  "fieldOfStudy": "Software Engineering",
  "institution": "MIT",
  "yearOfCompletion": 2022,
  "cgpa": 9.0
}
```

#### 2.5 Add Skills
```http
POST {{baseUrl}}/api/candidates/skills
Authorization: Bearer {{candidateToken}}
Content-Type: application/json

{
  "skillName": "C#",
  "proficiencyLevel": "Expert"
}
```

```http
POST {{baseUrl}}/api/candidates/skills
Authorization: Bearer {{candidateToken}}
Content-Type: application/json

{
  "skillName": "ASP.NET Core",
  "proficiencyLevel": "Advanced"
}
```

```http
POST {{baseUrl}}/api/candidates/skills
Authorization: Bearer {{candidateToken}}
Content-Type: application/json

{
  "skillName": "SQL Server",
  "proficiencyLevel": "Advanced"
}
```

#### 2.6 Update Profile
```http
PUT {{baseUrl}}/api/candidates/profile
Authorization: Bearer {{candidateToken}}
Content-Type: application/json

{
  "fullName": "John Doe",
  "age": 28,
  "address": "456 New Address, San Francisco, CA 94103",
  "resumeUrl": "https://example.com/resumes/john-doe-updated.pdf"
}
```

### Phase 3: Company & Recruiter Setup

#### 3.1 Login as Recruiter
```http
POST {{baseUrl}}/api/auth/login
Content-Type: application/json

{
  "email": "hr@techcorp.com",
  "password": "Recruiter@123456"
}
```

**Save the token**: Set `recruiterToken` variable

#### 3.2 Create Company Profile
```http
POST {{baseUrl}}/api/companies/profile
Authorization: Bearer {{recruiterToken}}
Content-Type: application/json

{
  "companyName": "Tech Corp Inc.",
  "description": "Leading technology company specializing in enterprise software solutions",
  "website": "https://techcorp.com",
  "industry": "Information Technology",
  "logoUrl": "https://techcorp.com/logo.png"
}
```

#### 3.3 Get Company Profile
```http
GET {{baseUrl}}/api/companies/profile
Authorization: Bearer {{recruiterToken}}
```

### Phase 4: Job Posting

#### 4.1 Post Job - Senior Developer (Requires Bachelor's)
```http
POST {{baseUrl}}/api/jobs
Authorization: Bearer {{recruiterToken}}
Content-Type: application/json

{
  "title": "Senior .NET Developer",
  "description": "We are seeking an experienced .NET developer to join our team. You will work on enterprise applications using the latest .NET technologies.",
  "requirements": "5+ years of experience with C# and ASP.NET Core, strong SQL skills, experience with microservices architecture",
  "minSalary": 90000,
  "maxSalary": 130000,
  "location": "San Francisco, CA (Remote)",
  "expiryDate": "2024-12-31T23:59:59Z",
  "jobRequirements": [
    {
      "degree": "Bachelor",
      "fieldOfStudy": "Computer Science",
      "minYearOfCompletion": 2018,
      "minCGPA": 7.5
    }
  ]
}
```

#### 4.2 Post Job - Lead Architect (Requires Master's)
```http
POST {{baseUrl}}/api/jobs
Authorization: Bearer {{recruiterToken}}
Content-Type: application/json

{
  "title": "Lead Software Architect",
  "description": "Looking for a seasoned architect to design scalable cloud-native applications.",
  "requirements": "10+ years experience, expertise in system design, cloud platforms (Azure/AWS)",
  "minSalary": 150000,
  "maxSalary": 200000,
  "location": "San Francisco, CA (Hybrid)",
  "expiryDate": "2024-12-31T23:59:59Z",
  "jobRequirements": [
    {
      "degree": "Master",
      "fieldOfStudy": "Software Engineering",
      "minYearOfCompletion": 2020,
      "minCGPA": 8.5
    }
  ]
}
```

#### 4.3 Post Job - Junior Developer (No specific requirements)
```http
POST {{baseUrl}}/api/jobs
Authorization: Bearer {{recruiterToken}}
Content-Type: application/json

{
  "title": "Junior .NET Developer",
  "description": "Entry-level position for fresh graduates passionate about software development.",
  "requirements": "Basic knowledge of C# and .NET, willingness to learn",
  "minSalary": 60000,
  "maxSalary": 80000,
  "location": "San Francisco, CA (On-site)",
  "expiryDate": "2024-12-31T23:59:59Z",
  "jobRequirements": []
}
```

#### 4.4 Get All Jobs (Public)
```http
GET {{baseUrl}}/api/jobs
```

#### 4.5 Get Recruiter's Jobs
```http
GET {{baseUrl}}/api/jobs/my-jobs
Authorization: Bearer {{recruiterToken}}
```

#### 4.6 Search Jobs by Location
```http
GET {{baseUrl}}/api/jobs/search?location=San Francisco
```

#### 4.7 Search Jobs by Salary Range
```http
GET {{baseUrl}}/api/jobs/search?minSalary=80000&maxSalary=120000
```

#### 4.8 Update Job
```http
PUT {{baseUrl}}/api/jobs/1
Authorization: Bearer {{recruiterToken}}
Content-Type: application/json

{
  "title": "Senior .NET Developer (Updated)",
  "description": "Updated job description...",
  "requirements": "Updated requirements...",
  "minSalary": 95000,
  "maxSalary": 135000,
  "location": "San Francisco, CA (Remote)",
  "expiryDate": "2024-12-31T23:59:59Z",
  "isActive": true,
  "jobRequirements": [
    {
      "degree": "Bachelor",
      "fieldOfStudy": "Computer Science",
      "minYearOfCompletion": 2018,
      "minCGPA": 7.5
    }
  ]
}
```

### Phase 5: Job Application (Candidate)

#### 5.1 Get Eligible Jobs for Candidate
```http
GET {{baseUrl}}/api/jobs/eligible
Authorization: Bearer {{candidateToken}}
```

**Expected**: Only jobs matching candidate's qualifications

#### 5.2 Apply for Senior Developer Position
```http
POST {{baseUrl}}/api/applications
Authorization: Bearer {{candidateToken}}
Content-Type: application/json

{
  "jobId": 1,
  "coverLetter": "I am excited to apply for the Senior .NET Developer position. With 5+ years of experience in C# and ASP.NET Core, I believe I would be a great fit for your team..."
}
```

**Expected**: 201 Created (because candidate has Bachelor's in CS with CGPA 8.5)

#### 5.3 Try to Apply Again (Should Fail)
```http
POST {{baseUrl}}/api/applications
Authorization: Bearer {{candidateToken}}
Content-Type: application/json

{
  "jobId": 1,
  "coverLetter": "Applying again..."
}
```

**Expected**: 400 Bad Request - "Already applied"

#### 5.4 Apply for Lead Architect Position
```http
POST {{baseUrl}}/api/applications
Authorization: Bearer {{candidateToken}}
Content-Type: application/json

{
  "jobId": 2,
  "coverLetter": "I am interested in the Lead Architect position. My Master's degree and experience make me a strong candidate..."
}
```

**Expected**: 201 Created (because candidate has Master's with CGPA 9.0)

#### 5.5 Get My Applications
```http
GET {{baseUrl}}/api/applications/my-applications
Authorization: Bearer {{candidateToken}}
```

### Phase 6: Application Management (Recruiter)

#### 6.1 View Applications for Job 1
```http
GET {{baseUrl}}/api/applications/job/1
Authorization: Bearer {{recruiterToken}}
```

#### 6.2 Shortlist Candidate
```http
PUT {{baseUrl}}/api/applications/1/status
Authorization: Bearer {{recruiterToken}}
Content-Type: application/json

{
  "status": 1
}
```

**Status Values**:
- 0 = Applied
- 1 = Shortlisted
- 2 = InterviewScheduled
- 3 = Rejected
- 4 = Accepted

#### 6.3 Try to Schedule Interview Before Shortlisting (Should Fail)
```http
POST {{baseUrl}}/api/interviews
Authorization: Bearer {{recruiterToken}}
Content-Type: application/json

{
  "applicationId": 2,
  "scheduledTime": "2024-02-20T14:00:00Z",
  "meetingLink": "https://meet.google.com/abc-defg-hij",
  "type": 1
}
```

**Expected**: 400 Bad Request - "Can only schedule for shortlisted"

#### 6.4 Shortlist Application 2
```http
PUT {{baseUrl}}/api/applications/2/status
Authorization: Bearer {{recruiterToken}}
Content-Type: application/json

{
  "status": 1
}
```

### Phase 7: Interview Scheduling

#### 7.1 Schedule Interview for Application 1
```http
POST {{baseUrl}}/api/interviews
Authorization: Bearer {{recruiterToken}}
Content-Type: application/json

{
  "applicationId": 1,
  "scheduledTime": "2024-02-15T10:00:00Z",
  "meetingLink": "https://meet.google.com/abc-defg-hij",
  "type": 1
}
```

**Type**: 0 = Mock, 1 = Real

#### 7.2 Schedule Interview for Application 2
```http
POST {{baseUrl}}/api/interviews
Authorization: Bearer {{recruiterToken}}
Content-Type: application/json

{
  "applicationId": 2,
  "scheduledTime": "2024-02-20T14:00:00Z",
  "meetingLink": "https://meet.google.com/xyz-uvwx-klm",
  "type": 1
}
```

#### 7.3 Get Recruiter's Interviews
```http
GET {{baseUrl}}/api/interviews/my-interviews
Authorization: Bearer {{recruiterToken}}
```

#### 7.4 Update Interview (Add Feedback)
```http
PUT {{baseUrl}}/api/interviews/1
Authorization: Bearer {{recruiterToken}}
Content-Type: application/json

{
  "scheduledTime": "2024-02-15T10:00:00Z",
  "meetingLink": "https://meet.google.com/abc-defg-hij",
  "feedback": "Excellent technical skills, good communication, strong cultural fit. Recommend for hire.",
  "status": 1
}
```

**Status**: 0 = Scheduled, 1 = Completed, 2 = Cancelled, 3 = NoShow

#### 7.5 Get Candidate's Interviews
```http
GET {{baseUrl}}/api/interviews/my-interviews
Authorization: Bearer {{candidateToken}}
```

### Phase 8: Mock Interview (Candidate)

#### 8.1 Get Mock Interview Questions (5 random)
```http
GET {{baseUrl}}/api/interviews/mock-questions?count=5
Authorization: Bearer {{candidateToken}}
```

#### 8.2 Get More Mock Questions (10 random)
```http
GET {{baseUrl}}/api/interviews/mock-questions?count=10
Authorization: Bearer {{candidateToken}}
```

### Phase 9: Admin Operations

#### 9.1 Login as Admin
```http
POST {{baseUrl}}/api/auth/login
Content-Type: application/json

{
  "email": "admin@jobportal.com",
  "password": "Admin@123456"
}
```

**Save the token**: Set `adminToken` variable

#### 9.2 Get All Users
```http
GET {{baseUrl}}/api/admin/users
Authorization: Bearer {{adminToken}}
```

#### 9.3 Get Analytics
```http
GET {{baseUrl}}/api/admin/analytics
Authorization: Bearer {{adminToken}}
```

#### 9.4 Deactivate User
```http
PUT {{baseUrl}}/api/admin/users/USER_ID/deactivate
Authorization: Bearer {{adminToken}}
```

#### 9.5 Activate User
```http
PUT {{baseUrl}}/api/admin/users/USER_ID/activate
Authorization: Bearer {{adminToken}}
```

### Phase 10: Authorization Testing

#### 10.1 Try to Post Job as Candidate (Should Fail)
```http
POST {{baseUrl}}/api/jobs
Authorization: Bearer {{candidateToken}}
Content-Type: application/json

{
  "title": "Test Job",
  "description": "This should fail...",
  "requirements": "None",
  "minSalary": 50000,
  "maxSalary": 70000,
  "location": "Anywhere",
  "jobRequirements": []
}
```

**Expected**: 403 Forbidden

#### 10.2 Try to Access Admin Endpoint as Recruiter (Should Fail)
```http
GET {{baseUrl}}/api/admin/users
Authorization: Bearer {{recruiterToken}}
```

**Expected**: 403 Forbidden

## Test Results Checklist

- [ ] Users can register with different roles
- [ ] Login returns valid JWT token
- [ ] Unauthorized requests are rejected
- [ ] Candidate can create and update profile
- [ ] Recruiter can create company profile
- [ ] Jobs can be posted with requirements
- [ ] Eligible jobs filter works correctly
- [ ] Cannot apply without matching qualifications
- [ ] Cannot apply twice for same job
- [ ] Application status updates work
- [ ] Cannot schedule interview without shortlisting
- [ ] Interview scheduling works after shortlisting
- [ ] Mock questions are randomized
- [ ] Admin can manage users
- [ ] Role-based authorization works correctly

## Common HTTP Status Codes

- **200 OK**: Request succeeded
- **201 Created**: Resource created successfully
- **204 No Content**: Success with no response body
- **400 Bad Request**: Invalid request data
- **401 Unauthorized**: Missing or invalid token
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

## Troubleshooting

### "Unauthorized" Error
- Check if token is included in Authorization header
- Verify token format: `Bearer YOUR_TOKEN`
- Check if token has expired (2 hours)

### "Forbidden" Error
- User doesn't have required role for the endpoint
- Check if correct token is being used

### "Profile not found" Error
- Create profile first using appropriate endpoint
- Candidate: `/api/candidates/profile`
- Recruiter: `/api/companies/profile`

---

**Test Coverage**: This guide covers all major API endpoints and business logic validations.
