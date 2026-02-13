using JobPortalAPI.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace JobPortalAPI.Infrastructure.Data;

public static class SampleDataSeeder
{
    public static async Task SeedAllDataAsync(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager)
    {
        // Seed Admin User
        var adminCredentials = await SeedAdminUserAsync(userManager, roleManager);
        
        // Seed Recruiter Users
        var recruiterUsers = await SeedRecruiterUsersAsync(userManager, roleManager);
        
        // Seed Candidate Users
        var candidateUsers = await SeedCandidateUsersAsync(userManager, roleManager);
        
        // Seed Company Profiles
        await SeedCompanyProfilesAsync(context, recruiterUsers);
        
        // Seed Candidate Profiles
        await SeedCandidateProfilesAsync(context, candidateUsers);
        
        // Seed Jobs
        await SeedJobsAsync(context);
        
        // Seed Applications
        await SeedApplicationsAsync(context);
        
        // Seed Interviews
        await SeedInterviewsAsync(context);
        
        await context.SaveChangesAsync();
        
        Console.WriteLine("========================================");
        Console.WriteLine("? SAMPLE DATA SEEDED SUCCESSFULLY!");
        Console.WriteLine("========================================");
        Console.WriteLine("\n?? ADMIN CREDENTIALS:");
        Console.WriteLine($"Email: {adminCredentials.Email}");
        Console.WriteLine($"Password: {adminCredentials.Password}");
        Console.WriteLine("========================================\n");
    }

    private static async Task<(string Email, string Password)> SeedAdminUserAsync(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager)
    {
        const string adminEmail = "admin@jobportal.com";
        const string adminPassword = "Admin@123456";

        var existingAdmin = await userManager.FindByEmailAsync(adminEmail);
        if (existingAdmin == null)
        {
            var admin = new ApplicationUser
            {
                UserName = adminEmail,
                Email = adminEmail,
                EmailConfirmed = true,
                IsActive = true,
                RefreshToken = GenerateRefreshToken(),
                RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7)
            };

            var result = await userManager.CreateAsync(admin, adminPassword);
            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(admin, "Admin");
                Console.WriteLine("? Admin user created successfully!");
            }
        }
        else
        {
            // Update existing admin with refresh token if null
            if (string.IsNullOrEmpty(existingAdmin.RefreshToken))
            {
                existingAdmin.RefreshToken = GenerateRefreshToken();
                existingAdmin.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
                await userManager.UpdateAsync(existingAdmin);
            }
            Console.WriteLine("??  Admin user already exists");
        }

        return (adminEmail, adminPassword);
    }

    private static async Task<List<ApplicationUser>> SeedRecruiterUsersAsync(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager)
    {
        var recruiters = new List<(string Email, string Password)>
        {
            ("hr@techcorp.com", "Recruiter@123456"),
            ("hr@innovatesoft.com", "Recruiter@123456"),
            ("hr@startupzone.com", "Recruiter@123456")
        };

        var createdUsers = new List<ApplicationUser>();

        foreach (var (email, password) in recruiters)
        {
            var existing = await userManager.FindByEmailAsync(email);
            if (existing == null)
            {
                var user = new ApplicationUser
                {
                    UserName = email,
                    Email = email,
                    EmailConfirmed = true,
                    IsActive = true,
                    RefreshToken = GenerateRefreshToken(),
                    RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7)
                };

                var result = await userManager.CreateAsync(user, password);
                if (result.Succeeded)
                {
                    await userManager.AddToRoleAsync(user, "Recruiter");
                    createdUsers.Add(user);
                    Console.WriteLine($"? Recruiter created: {email}");
                }
            }
            else
            {
                // Update existing user with refresh token if null
                if (string.IsNullOrEmpty(existing.RefreshToken))
                {
                    existing.RefreshToken = GenerateRefreshToken();
                    existing.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
                    await userManager.UpdateAsync(existing);
                }
                createdUsers.Add(existing);
                Console.WriteLine($"??  Recruiter already exists: {email}");
            }
        }

        return createdUsers;
    }

    private static async Task<List<ApplicationUser>> SeedCandidateUsersAsync(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager)
    {
        var candidates = new List<(string Email, string Password)>
        {
            ("john.doe@email.com", "Candidate@123456"),
            ("jane.smith@email.com", "Candidate@123456"),
            ("mike.johnson@email.com", "Candidate@123456"),
            ("sarah.williams@email.com", "Candidate@123456"),
            ("david.brown@email.com", "Candidate@123456")
        };

        var createdUsers = new List<ApplicationUser>();

        foreach (var (email, password) in candidates)
        {
            var existing = await userManager.FindByEmailAsync(email);
            if (existing == null)
            {
                var user = new ApplicationUser
                {
                    UserName = email,
                    Email = email,
                    EmailConfirmed = true,
                    IsActive = true,
                    RefreshToken = GenerateRefreshToken(),
                    RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7)
                };

                var result = await userManager.CreateAsync(user, password);
                if (result.Succeeded)
                {
                    await userManager.AddToRoleAsync(user, "Candidate");
                    createdUsers.Add(user);
                    Console.WriteLine($"? Candidate created: {email}");
                }
            }
            else
            {
                // Update existing user with refresh token if null
                if (string.IsNullOrEmpty(existing.RefreshToken))
                {
                    existing.RefreshToken = GenerateRefreshToken();
                    existing.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
                    await userManager.UpdateAsync(existing);
                }
                createdUsers.Add(existing);
                Console.WriteLine($"??  Candidate already exists: {email}");
            }
        }

        return createdUsers;
    }

    private static async Task SeedCompanyProfilesAsync(
        ApplicationDbContext context,
        List<ApplicationUser> recruiterUsers)
    {
        if (await context.CompanyProfiles.AnyAsync())
        {
            Console.WriteLine("??  Company profiles already exist");
            return;
        }

        var companies = new List<CompanyProfile>
        {
            new CompanyProfile
            {
                UserId = recruiterUsers[0].Id,
                CompanyName = "Tech Corp Inc.",
                Description = "Leading technology company specializing in enterprise software solutions and cloud computing.",
                Website = "https://techcorp.com",
                Industry = "Information Technology",
                LogoUrl = "https://ui-avatars.com/api/?name=Tech+Corp&size=200&background=0D8ABC&color=fff&bold=true",
                CreatedDate = DateTime.UtcNow
            },
            new CompanyProfile
            {
                UserId = recruiterUsers[1].Id,
                CompanyName = "InnovateSoft Solutions",
                Description = "Innovative software development company focusing on AI and machine learning solutions.",
                Website = "https://innovatesoft.com",
                Industry = "Software Development",
                LogoUrl = "https://ui-avatars.com/api/?name=InnovateSoft&size=200&background=6366F1&color=fff&bold=true",
                CreatedDate = DateTime.UtcNow
            },
            new CompanyProfile
            {
                UserId = recruiterUsers[2].Id,
                CompanyName = "StartupZone",
                Description = "Dynamic startup hub providing cutting-edge web and mobile applications.",
                Website = "https://startupzone.com",
                Industry = "Technology Startup",
                LogoUrl = "https://ui-avatars.com/api/?name=StartupZone&size=200&background=10B981&color=fff&bold=true",
                CreatedDate = DateTime.UtcNow
            }
        };

        await context.CompanyProfiles.AddRangeAsync(companies);
        await context.SaveChangesAsync();
        Console.WriteLine($"? {companies.Count} company profiles created");
    }

    private static async Task SeedCandidateProfilesAsync(
        ApplicationDbContext context,
        List<ApplicationUser> candidateUsers)
    {
        if (await context.CandidateProfiles.AnyAsync())
        {
            Console.WriteLine("??  Candidate profiles already exist");
            return;
        }

        var candidateProfiles = new List<CandidateProfile>
        {
            new CandidateProfile
            {
                UserId = candidateUsers[0].Id,
                FullName = "John Doe",
                Age = 28,
                Address = "123 Tech Street, San Francisco, CA 94102",
                ProfilePhotoUrl = "https://i.pravatar.cc/300?img=12",
                ResumeUrl = "https://example.com/resumes/john-doe.pdf",
                CreatedDate = DateTime.UtcNow
            },
            new CandidateProfile
            {
                UserId = candidateUsers[1].Id,
                FullName = "Jane Smith",
                Age = 26,
                Address = "456 Innovation Ave, Austin, TX 78701",
                ProfilePhotoUrl = "https://i.pravatar.cc/300?img=47",
                ResumeUrl = "https://example.com/resumes/jane-smith.pdf",
                CreatedDate = DateTime.UtcNow
            },
            new CandidateProfile
            {
                UserId = candidateUsers[2].Id,
                FullName = "Mike Johnson",
                Age = 30,
                Address = "789 Developer Road, Seattle, WA 98101",
                ProfilePhotoUrl = "https://i.pravatar.cc/300?img=33",
                ResumeUrl = "https://example.com/resumes/mike-johnson.pdf",
                CreatedDate = DateTime.UtcNow
            },
            new CandidateProfile
            {
                UserId = candidateUsers[3].Id,
                FullName = "Sarah Williams",
                Age = 25,
                Address = "321 Code Lane, New York, NY 10001",
                ProfilePhotoUrl = "https://i.pravatar.cc/300?img=44",
                ResumeUrl = "https://example.com/resumes/sarah-williams.pdf",
                CreatedDate = DateTime.UtcNow
            },
            new CandidateProfile
            {
                UserId = candidateUsers[4].Id,
                FullName = "David Brown",
                Age = 32,
                Address = "654 Software Blvd, Boston, MA 02101",
                ProfilePhotoUrl = "https://i.pravatar.cc/300?img=68",
                ResumeUrl = "https://example.com/resumes/david-brown.pdf",
                CreatedDate = DateTime.UtcNow
            }
        };

        await context.CandidateProfiles.AddRangeAsync(candidateProfiles);
        await context.SaveChangesAsync();

        // Seed Educations
        var educations = new List<Education>
        {
            // John Doe - Bachelor's and Master's
            new Education { CandidateProfileId = 1, Degree = "Bachelor", FieldOfStudy = "Computer Science", Institution = "Stanford University", YearOfCompletion = 2018, CGPA = 8.5m },
            new Education { CandidateProfileId = 1, Degree = "Master", FieldOfStudy = "Software Engineering", Institution = "MIT", YearOfCompletion = 2020, CGPA = 9.0m },
            
            // Jane Smith - Bachelor's
            new Education { CandidateProfileId = 2, Degree = "Bachelor", FieldOfStudy = "Information Technology", Institution = "University of Texas", YearOfCompletion = 2020, CGPA = 8.2m },
            
            // Mike Johnson - Bachelor's and Master's
            new Education { CandidateProfileId = 3, Degree = "Bachelor", FieldOfStudy = "Computer Science", Institution = "University of Washington", YearOfCompletion = 2015, CGPA = 7.8m },
            new Education { CandidateProfileId = 3, Degree = "Master", FieldOfStudy = "Data Science", Institution = "Carnegie Mellon", YearOfCompletion = 2017, CGPA = 8.7m },
            
            // Sarah Williams - Bachelor's
            new Education { CandidateProfileId = 4, Degree = "Bachelor", FieldOfStudy = "Computer Science", Institution = "Columbia University", YearOfCompletion = 2021, CGPA = 9.2m },
            
            // David Brown - Bachelor's and PhD
            new Education { CandidateProfileId = 5, Degree = "Bachelor", FieldOfStudy = "Computer Engineering", Institution = "Harvard University", YearOfCompletion = 2012, CGPA = 8.9m },
            new Education { CandidateProfileId = 5, Degree = "PhD", FieldOfStudy = "Artificial Intelligence", Institution = "Stanford University", YearOfCompletion = 2018, CGPA = 9.5m }
        };

        await context.Educations.AddRangeAsync(educations);

        // Seed Skills
        var skills = new List<Skill>
        {
            // John Doe
            new Skill { CandidateProfileId = 1, SkillName = "C#", ProficiencyLevel = "Expert" },
            new Skill { CandidateProfileId = 1, SkillName = "ASP.NET Core", ProficiencyLevel = "Expert" },
            new Skill { CandidateProfileId = 1, SkillName = "SQL Server", ProficiencyLevel = "Advanced" },
            new Skill { CandidateProfileId = 1, SkillName = "Azure", ProficiencyLevel = "Advanced" },
            
            // Jane Smith
            new Skill { CandidateProfileId = 2, SkillName = "JavaScript", ProficiencyLevel = "Advanced" },
            new Skill { CandidateProfileId = 2, SkillName = "React", ProficiencyLevel = "Advanced" },
            new Skill { CandidateProfileId = 2, SkillName = "Node.js", ProficiencyLevel = "Intermediate" },
            
            // Mike Johnson
            new Skill { CandidateProfileId = 3, SkillName = "Python", ProficiencyLevel = "Expert" },
            new Skill { CandidateProfileId = 3, SkillName = "Machine Learning", ProficiencyLevel = "Advanced" },
            new Skill { CandidateProfileId = 3, SkillName = "TensorFlow", ProficiencyLevel = "Advanced" },
            
            // Sarah Williams
            new Skill { CandidateProfileId = 4, SkillName = "Java", ProficiencyLevel = "Advanced" },
            new Skill { CandidateProfileId = 4, SkillName = "Spring Boot", ProficiencyLevel = "Advanced" },
            new Skill { CandidateProfileId = 4, SkillName = "Docker", ProficiencyLevel = "Intermediate" },
            
            // David Brown
            new Skill { CandidateProfileId = 5, SkillName = "C#", ProficiencyLevel = "Expert" },
            new Skill { CandidateProfileId = 5, SkillName = "System Design", ProficiencyLevel = "Expert" },
            new Skill { CandidateProfileId = 5, SkillName = "Microservices", ProficiencyLevel = "Expert" },
            new Skill { CandidateProfileId = 5, SkillName = "Kubernetes", ProficiencyLevel = "Advanced" }
        };

        await context.Skills.AddRangeAsync(skills);
        await context.SaveChangesAsync();
        
        Console.WriteLine($"? {candidateProfiles.Count} candidate profiles created");
        Console.WriteLine($"? {educations.Count} education records created");
        Console.WriteLine($"? {skills.Count} skills created");
    }

    private static async Task SeedJobsAsync(ApplicationDbContext context)
    {
        if (await context.Jobs.AnyAsync())
        {
            Console.WriteLine("??  Jobs already exist");
            return;
        }

        var jobs = new List<Job>
        {
            new Job
            {
                CompanyProfileId = 1,
                Title = "Senior .NET Developer",
                Description = "We are seeking an experienced .NET developer to join our team. You will work on enterprise applications using the latest .NET technologies.",
                Requirements = "5+ years of experience with C# and ASP.NET Core, strong SQL skills, experience with microservices architecture",
                MinSalary = 90000,
                MaxSalary = 130000,
                Location = "San Francisco, CA (Remote)",
                PostingDate = DateTime.UtcNow,
                ExpiryDate = DateTime.UtcNow.AddMonths(2),
                IsActive = true
            },
            new Job
            {
                CompanyProfileId = 1,
                Title = "Lead Software Architect",
                Description = "Looking for a seasoned architect to design scalable cloud-native applications.",
                Requirements = "10+ years experience, expertise in system design, cloud platforms (Azure/AWS)",
                MinSalary = 150000,
                MaxSalary = 200000,
                Location = "San Francisco, CA (Hybrid)",
                PostingDate = DateTime.UtcNow,
                ExpiryDate = DateTime.UtcNow.AddMonths(2),
                IsActive = true
            },
            new Job
            {
                CompanyProfileId = 2,
                Title = "Full Stack Developer",
                Description = "Join our innovative team to build cutting-edge web applications.",
                Requirements = "3+ years of experience with React and Node.js, knowledge of cloud platforms",
                MinSalary = 75000,
                MaxSalary = 110000,
                Location = "Austin, TX (On-site)",
                PostingDate = DateTime.UtcNow,
                ExpiryDate = DateTime.UtcNow.AddMonths(2),
                IsActive = true
            },
            new Job
            {
                CompanyProfileId = 2,
                Title = "Machine Learning Engineer",
                Description = "Work on exciting AI and ML projects to solve real-world problems.",
                Requirements = "Strong background in Python, ML frameworks (TensorFlow, PyTorch), experience with data science",
                MinSalary = 100000,
                MaxSalary = 145000,
                Location = "Austin, TX (Remote)",
                PostingDate = DateTime.UtcNow,
                ExpiryDate = DateTime.UtcNow.AddMonths(2),
                IsActive = true
            },
            new Job
            {
                CompanyProfileId = 3,
                Title = "Junior Software Developer",
                Description = "Entry-level position for fresh graduates passionate about software development.",
                Requirements = "Basic knowledge of programming, willingness to learn, team player",
                MinSalary = 60000,
                MaxSalary = 80000,
                Location = "Seattle, WA (On-site)",
                PostingDate = DateTime.UtcNow,
                ExpiryDate = DateTime.UtcNow.AddMonths(2),
                IsActive = true
            },
            new Job
            {
                CompanyProfileId = 3,
                Title = "DevOps Engineer",
                Description = "Help us build and maintain robust CI/CD pipelines and infrastructure.",
                Requirements = "Experience with Docker, Kubernetes, CI/CD tools, cloud platforms",
                MinSalary = 85000,
                MaxSalary = 120000,
                Location = "Seattle, WA (Hybrid)",
                PostingDate = DateTime.UtcNow,
                ExpiryDate = DateTime.UtcNow.AddMonths(2),
                IsActive = true
            }
        };

        await context.Jobs.AddRangeAsync(jobs);
        await context.SaveChangesAsync();

        // Seed Job Requirements
        var jobRequirements = new List<JobRequirement>
        {
            // Senior .NET Developer
            new JobRequirement { JobId = 1, Degree = "Bachelor", FieldOfStudy = "Computer Science", MinYearOfCompletion = 2018, MinCGPA = 7.5m },
            
            // Lead Software Architect
            new JobRequirement { JobId = 2, Degree = "Master", FieldOfStudy = "Software Engineering", MinYearOfCompletion = 2015, MinCGPA = 8.5m },
            
            // Full Stack Developer
            new JobRequirement { JobId = 3, Degree = "Bachelor", FieldOfStudy = "Information Technology", MinYearOfCompletion = 2019, MinCGPA = 7.0m },
            
            // Machine Learning Engineer
            new JobRequirement { JobId = 4, Degree = "Master", FieldOfStudy = "Data Science", MinYearOfCompletion = 2017, MinCGPA = 8.0m },
            
            // Junior Software Developer - No specific requirements
            
            // DevOps Engineer
            new JobRequirement { JobId = 6, Degree = "Bachelor", FieldOfStudy = "Computer Science", MinYearOfCompletion = 2019, MinCGPA = 7.0m }
        };

        await context.JobRequirements.AddRangeAsync(jobRequirements);
        await context.SaveChangesAsync();
        
        Console.WriteLine($"? {jobs.Count} jobs created");
        Console.WriteLine($"? {jobRequirements.Count} job requirements created");
    }

    private static async Task SeedApplicationsAsync(ApplicationDbContext context)
    {
        if (await context.JobApplications.AnyAsync())
        {
            Console.WriteLine("??  Applications already exist");
            return;
        }

        var applications = new List<JobApplication>
        {
            // John Doe applications
            new JobApplication
            {
                JobId = 1,
                CandidateProfileId = 1,
                Status = ApplicationStatus.Shortlisted,
                AppliedDate = DateTime.UtcNow.AddDays(-5),
                CoverLetter = "I am very excited about this opportunity. With my Master's degree and extensive experience in .NET development..."
            },
            new JobApplication
            {
                JobId = 2,
                CandidateProfileId = 1,
                Status = ApplicationStatus.InterviewScheduled,
                AppliedDate = DateTime.UtcNow.AddDays(-4),
                CoverLetter = "My experience in architecting enterprise solutions makes me a perfect fit..."
            },
            
            // Jane Smith applications
            new JobApplication
            {
                JobId = 3,
                CandidateProfileId = 2,
                Status = ApplicationStatus.Shortlisted,
                AppliedDate = DateTime.UtcNow.AddDays(-6),
                CoverLetter = "As a full-stack developer with React and Node.js experience..."
            },
            
            // Mike Johnson applications
            new JobApplication
            {
                JobId = 4,
                CandidateProfileId = 3,
                Status = ApplicationStatus.Applied,
                AppliedDate = DateTime.UtcNow.AddDays(-3),
                CoverLetter = "With my Master's in Data Science and hands-on ML experience..."
            },
            
            // Sarah Williams applications
            new JobApplication
            {
                JobId = 5,
                CandidateProfileId = 4,
                Status = ApplicationStatus.Applied,
                AppliedDate = DateTime.UtcNow.AddDays(-2),
                CoverLetter = "As a recent graduate with strong fundamentals..."
            },
            
            // David Brown applications
            new JobApplication
            {
                JobId = 2,
                CandidateProfileId = 5,
                Status = ApplicationStatus.Accepted,
                AppliedDate = DateTime.UtcNow.AddDays(-10),
                CoverLetter = "With my PhD in AI and 10+ years of industry experience..."
            },
            new JobApplication
            {
                JobId = 1,
                CandidateProfileId = 5,
                Status = ApplicationStatus.Rejected,
                AppliedDate = DateTime.UtcNow.AddDays(-8),
                CoverLetter = "I'm interested in this position..."
            }
        };

        await context.JobApplications.AddRangeAsync(applications);
        await context.SaveChangesAsync();
        
        Console.WriteLine($"? {applications.Count} job applications created");
    }

    private static async Task SeedInterviewsAsync(ApplicationDbContext context)
    {
        if (await context.Interviews.AnyAsync())
        {
            Console.WriteLine("??  Interviews already exist");
            return;
        }

        var interviews = new List<Interview>
        {
            // John Doe - Lead Architect position
            new Interview
            {
                ApplicationId = 2,
                ScheduledTime = DateTime.UtcNow.AddDays(3).AddHours(10),
                MeetingLink = "https://meet.google.com/abc-defg-hij",
                Type = InterviewType.Real,
                Status = InterviewStatus.Scheduled,
                CreatedDate = DateTime.UtcNow
            },
            
            // Jane Smith - Full Stack Developer
            new Interview
            {
                ApplicationId = 3,
                ScheduledTime = DateTime.UtcNow.AddDays(5).AddHours(14),
                MeetingLink = "https://zoom.us/j/123456789",
                Type = InterviewType.Real,
                Status = InterviewStatus.Scheduled,
                CreatedDate = DateTime.UtcNow
            }
        };

        await context.Interviews.AddRangeAsync(interviews);
        await context.SaveChangesAsync();
        
        Console.WriteLine($"? {interviews.Count} interviews scheduled");
    }

    private static string GenerateRefreshToken()
    {
        var randomNumber = new byte[32];
        using var rng = System.Security.Cryptography.RandomNumberGenerator.Create();
        rng.GetBytes(randomNumber);
        return Convert.ToBase64String(randomNumber);
    }
}
