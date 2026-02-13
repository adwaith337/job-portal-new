# Job Portal API - ASP.NET Core 8.0

A robust, production-ready Job Portal API built with ASP.NET Core 8.0, implementing Clean Architecture principles with comprehensive role-based access control.

## ??? Architecture

This project follows **Clean Architecture** with clear separation of concerns:

```
JobPortalAPI/
??? Domain/                    # Core business entities
?   ??? Entities/
?       ??? ApplicationUser.cs
?       ??? CandidateProfile.cs
?       ??? CompanyProfile.cs
?       ??? Education.cs
?       ??? Skill.cs
?       ??? Job.cs
?       ??? JobRequirement.cs
?       ??? JobApplication.cs
?       ??? Interview.cs
?       ??? MockInterviewQuestion.cs
?
??? Application/               # Business logic & DTOs
?   ??? DTOs/
?   ?   ??? Auth/
?   ?   ??? Candidate/
?   ?   ??? Company/
?   ?   ??? Job/
?   ?   ??? Application/
?   ?   ??? Interview/
?   ??? Interfaces/
?   ?   ??? IRepository.cs
?   ?   ??? IUnitOfWork.cs
?   ?   ??? IAuthService.cs
?   ?   ??? ITokenService.cs
?   ?   ??? IJobService.cs
?   ?   ??? ICandidateService.cs
?   ?   ??? IJobApplicationService.cs
?   ?   ??? IInterviewService.cs
?   ??? Services/
?       ??? AuthService.cs
?       ??? TokenService.cs
?       ??? JobService.cs
?       ??? CandidateService.cs
?       ??? JobApplicationService.cs
?       ??? InterviewService.cs
?
??? Infrastructure/            # Data access & repositories
?   ??? Data/
?   ?   ??? ApplicationDbContext.cs
?   ??? Repositories/
?       ??? Repository.cs
?       ??? UnitOfWork.cs
?
??? Controllers/               # API endpoints
    ??? AuthController.cs
    ??? JobsController.cs
    ??? CandidatesController.cs
    ??? CompaniesController.cs
    ??? ApplicationsController.cs
    ??? InterviewsController.cs
    ??? AdminController.cs
```

## ?? Features

### Authentication & Authorization
- JWT-based authentication with refresh tokens
- Role-based access control (Admin, Recruiter, Candidate)
- Secure password hashing using ASP.NET Core Identity

### Core Functionality

#### ????? Candidate Features
- ? Create and update profile with education and skills
- ? View jobs with advanced filtering (salary, location, qualification)
- ? **Qualification-based eligibility check** - Can only apply for jobs matching their qualifications
- ? Apply for jobs with cover letter
- ? View application status
- ? Access mock interview questions (randomized)

#### ?? Recruiter (Company) Features
- ? Create and manage company profile
- ? Post, edit, and delete job listings
- ? Define job requirements (degree, field of study, CGPA, year)
- ? View all applications for their jobs
- ? Update application status (Applied ? Shortlisted ? Interview Scheduled ? Rejected/Accepted)
- ? **Schedule interviews only for shortlisted candidates** (Business rule enforced)
- ? Provide interview feedback

#### ?? Admin Features
- ? View all users with roles
- ? Activate/Deactivate user accounts
- ? Delete users
- ? View site analytics

## ?? Technical Stack

- **Framework**: ASP.NET Core 8.0 Web API
- **Database**: MS SQL Server with Entity Framework Core (Code-First)
- **Authentication**: JWT Bearer Tokens
- **Identity**: ASP.NET Core Identity
- **Architecture**: Clean Architecture with Repository & Unit of Work patterns
- **API Documentation**: Swagger/OpenAPI

## ?? NuGet Packages

```xml
- Microsoft.AspNetCore.Authentication.JwtBearer (8.0.0)
- Microsoft.AspNetCore.Identity.EntityFrameworkCore (8.0.0)
- Microsoft.EntityFrameworkCore (8.0.0)
- Microsoft.EntityFrameworkCore.SqlServer (8.0.0)
- Microsoft.EntityFrameworkCore.Tools (8.0.0)
- System.IdentityModel.Tokens.Jwt (8.0.0)
- Swashbuckle.AspNetCore (6.6.2)
```

## ?? Configuration

### 1. Update Connection String

Edit `appsettings.json`:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER;Database=JobPortalDB;Trusted_Connection=true;MultipleActiveResultSets=true"
  },
  "Jwt": {
    "Key": "YourSuperSecretKeyThatIsAtLeast32CharactersLong!@#$",
    "Issuer": "JobPortalAPI",
    "Audience": "JobPortalClient"
  }
}
```

### 2. Apply Database Migrations

```bash
# Add initial migration
dotnet ef migrations add InitialCreate

# Update database
dotnet ef database update
```

### 3. Run the Application

```bash
dotnet run
```

The API will be available at:
- HTTPS: `https://localhost:7xxx`
- HTTP: `http://localhost:5xxx`
- Swagger UI: `https://localhost:7xxx/swagger`

## ?? API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | None |
| POST | `/login` | Login user | None |
| POST | `/refresh-token` | Refresh access token | None |

### Jobs (`/api/jobs`)
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| POST | `/` | Create job | Recruiter |
| PUT | `/{id}` | Update job | Recruiter |
| DELETE | `/{id}` | Delete job | Recruiter |
| GET | `/{id}` | Get job by ID | All |
| GET | `/` | Get all active jobs | All |
| GET | `/my-jobs` | Get recruiter's jobs | Recruiter |
| GET | `/search` | Search jobs with filters | All |
| GET | `/eligible` | Get eligible jobs for candidate | Candidate |

### Candidates (`/api/candidates`)
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| POST | `/profile` | Create candidate profile | Candidate |
| PUT | `/profile` | Update profile | Candidate |
| GET | `/profile` | Get profile | Candidate |
| POST | `/education` | Add education | Candidate |
| DELETE | `/education/{id}` | Remove education | Candidate |
| POST | `/skills` | Add skill | Candidate |
| DELETE | `/skills/{id}` | Remove skill | Candidate |

### Companies (`/api/companies`)
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| POST | `/profile` | Create company profile | Recruiter |
| PUT | `/profile` | Update profile | Recruiter |
| GET | `/profile` | Get profile | Recruiter |

### Applications (`/api/applications`)
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| POST | `/` | Apply for job | Candidate |
| GET | `/{id}` | Get application details | Auth |
| GET | `/my-applications` | Get candidate's applications | Candidate |
| GET | `/job/{jobId}` | Get job applications | Recruiter |
| PUT | `/{id}/status` | Update application status | Recruiter |

### Interviews (`/api/interviews`)
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| POST | `/` | Schedule interview | Recruiter |
| PUT | `/{id}` | Update interview | Recruiter |
| GET | `/my-interviews` | Get interviews | Candidate/Recruiter |
| GET | `/mock-questions` | Get mock questions | Candidate |

### Admin (`/api/admin`)
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| GET | `/users` | Get all users | Admin |
| PUT | `/users/{id}/activate` | Activate user | Admin |
| PUT | `/users/{id}/deactivate` | Deactivate user | Admin |
| DELETE | `/users/{id}` | Delete user | Admin |
| GET | `/analytics` | Get site analytics | Admin |

## ?? Business Rules Implemented

### 1. Qualification-Based Job Application
The system enforces strict qualification matching:

```csharp
// Candidates can only apply if they meet at least one job requirement
// Matching criteria:
// - Degree must match
// - Field of study must match (if specified)
// - Year of completion >= minimum required
// - CGPA >= minimum required (if specified)
```

**Example**: A job requiring "Bachelor's in Computer Science, CGPA 7.5+" can only be applied to by candidates with matching qualifications.

### 2. Interview Scheduling Restriction
Interviews can **only** be scheduled for candidates with `Shortlisted` status:

```csharp
if (application.Status != ApplicationStatus.Shortlisted)
{
    throw new InvalidOperationException(
        "Interviews can only be scheduled for shortlisted candidates");
}
```

**Workflow**:
1. Candidate applies ? Status: `Applied`
2. Recruiter reviews ? Updates to: `Shortlisted`
3. Recruiter can now schedule interview ? Status: `InterviewScheduled`

## ?? Database Schema

### Key Entities
- **ApplicationUser** - Base user with Identity
- **CandidateProfile** - One-to-One with User
- **CompanyProfile** - One-to-One with User
- **Education** - Many-to-One with CandidateProfile
- **Skill** - Many-to-One with CandidateProfile
- **Job** - Many-to-One with CompanyProfile
- **JobRequirement** - Many-to-One with Job
- **JobApplication** - Many-to-One with Job and CandidateProfile
- **Interview** - One-to-One with JobApplication

## ?? Testing the API

### 1. Register Users

**Register Admin**:
```json
POST /api/auth/register
{
  "email": "admin@jobportal.com",
  "password": "Admin@123",
  "role": "Admin"
}
```

**Register Recruiter**:
```json
POST /api/auth/register
{
  "email": "recruiter@company.com",
  "password": "Recruiter@123",
  "role": "Recruiter"
}
```

**Register Candidate**:
```json
POST /api/auth/register
{
  "email": "candidate@email.com",
  "password": "Candidate@123",
  "role": "Candidate"
}
```

### 2. Login and Get Token

```json
POST /api/auth/login
{
  "email": "candidate@email.com",
  "password": "Candidate@123"
}
```

**Response**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "base64string...",
  "email": "candidate@email.com",
  "role": "Candidate",
  "expiration": "2024-01-01T12:00:00Z"
}
```

### 3. Use Token in Swagger
1. Click "Authorize" button in Swagger UI
2. Enter: `Bearer {your-token}`
3. Click "Authorize"

### 4. Create Complete Workflow

**As Candidate**:
1. Create profile with education (Bachelor's in CS)
2. Add skills
3. View eligible jobs
4. Apply for matching jobs

**As Recruiter**:
1. Create company profile
2. Post job with requirements
3. View applications
4. Shortlist candidates
5. Schedule interviews

## ??? Security Features

- ? Password hashing with ASP.NET Core Identity
- ? JWT token-based authentication
- ? Refresh token rotation
- ? Role-based authorization
- ? Secure password requirements
- ? Token expiration (2 hours for access, 7 days for refresh)

## ?? Sample Data Seeding (Optional)

You can seed mock interview questions by adding to DbContext:

```csharp
protected override void OnModelCreating(ModelBuilder builder)
{
    base.OnModelCreating(builder);
    
    builder.Entity<MockInterviewQuestion>().HasData(
        new MockInterviewQuestion
        {
            Id = 1,
            Question = "Tell me about yourself",
            Category = "HR",
            DifficultyLevel = "Easy"
        },
        new MockInterviewQuestion
        {
            Id = 2,
            Question = "Explain SOLID principles",
            Category = "Technical",
            DifficultyLevel = "Medium"
        }
    );
}
```

## ?? Future Enhancements

- Email notifications for application status changes
- File upload for resumes
- Advanced search with ElasticSearch
- Real-time notifications with SignalR
- Rate limiting
- Caching with Redis
- Logging with Serilog
- Unit and integration tests

## ?? License

This project is created for educational purposes.

## ????? Author

Built with ?? using ASP.NET Core 8.0

---

**Happy Coding! ??**
