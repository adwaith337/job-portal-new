using JobPortalAPI.Application.DTOs.Application;
using JobPortalAPI.Application.Interfaces;
using JobPortalAPI.Domain.Entities;
using JobApplication = JobPortalAPI.Domain.Entities.JobApplication;

namespace JobPortalAPI.Application.Services;

public class JobApplicationService : IJobApplicationService
{
    private readonly IUnitOfWork _unitOfWork;

    public JobApplicationService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<JobApplicationDto> ApplyForJobAsync(string userId, CreateJobApplicationDto createDto)
    {
        var candidateProfile = await _unitOfWork.Repository<CandidateProfile>()
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (candidateProfile == null)
        {
            throw new InvalidOperationException("Candidate profile not found. Please create your profile first.");
        }

        var job = await _unitOfWork.Repository<Job>().GetByIdAsync(createDto.JobId);
        if (job == null || !job.IsActive)
        {
            throw new InvalidOperationException("Job not found or is no longer active");
        }

        var existingApplication = await _unitOfWork.Repository<JobApplication>()
            .FirstOrDefaultAsync(a => a.JobId == createDto.JobId && a.CandidateProfileId == candidateProfile.Id);

        if (existingApplication != null)
        {
            throw new InvalidOperationException("You have already applied for this job");
        }

        var jobRequirements = await _unitOfWork.Repository<JobRequirement>()
            .FindAsync(jr => jr.JobId == createDto.JobId);

        if (jobRequirements.Any())
        {
            var candidateEducations = await _unitOfWork.Repository<Education>()
                .FindAsync(e => e.CandidateProfileId == candidateProfile.Id);

            bool meetsRequirements = false;

            foreach (var jobReq in jobRequirements)
            {
                var matchingEducation = candidateEducations.FirstOrDefault(e =>
                    e.Degree.Equals(jobReq.Degree, StringComparison.OrdinalIgnoreCase) &&
                    (string.IsNullOrEmpty(jobReq.FieldOfStudy) ||
                     e.FieldOfStudy.Equals(jobReq.FieldOfStudy, StringComparison.OrdinalIgnoreCase)) &&
                    (!jobReq.MinYearOfCompletion.HasValue || e.YearOfCompletion >= jobReq.MinYearOfCompletion.Value) &&
                    (!jobReq.MinCGPA.HasValue || (e.CGPA.HasValue && e.CGPA.Value >= jobReq.MinCGPA.Value)));

                if (matchingEducation != null)
                {
                    meetsRequirements = true;
                    break;
                }
            }

            if (!meetsRequirements)
            {
                throw new InvalidOperationException("You do not meet the educational requirements for this job");
            }
        }

        var application = new JobApplication
        {
            JobId = createDto.JobId,
            CandidateProfileId = candidateProfile.Id,
            CoverLetter = createDto.CoverLetter,
            Status = ApplicationStatus.Applied
        };

        await _unitOfWork.Repository<JobApplication>().AddAsync(application);
        await _unitOfWork.SaveChangesAsync();

        return await GetApplicationByIdAsync(application.Id) ?? throw new InvalidOperationException("Failed to create application");
    }

    public async Task<IEnumerable<JobApplicationDto>> GetCandidateApplicationsAsync(string userId)
    {
        var candidateProfile = await _unitOfWork.Repository<CandidateProfile>()
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (candidateProfile == null)
        {
            return Enumerable.Empty<JobApplicationDto>();
        }

        var applications = await _unitOfWork.Repository<JobApplication>()
            .FindAsync(a => a.CandidateProfileId == candidateProfile.Id);

        var result = new List<JobApplicationDto>();

        foreach (var app in applications)
        {
            var job = await _unitOfWork.Repository<Job>().GetByIdAsync(app.JobId);
            var companyProfile = job != null ? await _unitOfWork.Repository<CompanyProfile>()
                .GetByIdAsync(job.CompanyProfileId) : null;

            result.Add(new JobApplicationDto
            {
                Id = app.Id,
                JobId = app.JobId,
                JobTitle = job?.Title ?? "Unknown",
                CompanyName = companyProfile?.CompanyName ?? "Unknown",
                CandidateProfileId = app.CandidateProfileId,
                CandidateName = candidateProfile.FullName,
                Status = app.Status,
                AppliedDate = app.AppliedDate,
                UpdatedDate = app.UpdatedDate,
                CoverLetter = app.CoverLetter
            });
        }

        return result;
    }

    public async Task<IEnumerable<JobApplicationDto>> GetJobApplicationsAsync(int jobId, string recruiterId)
    {
        var companyProfile = await _unitOfWork.Repository<CompanyProfile>()
            .FirstOrDefaultAsync(c => c.UserId == recruiterId);

        if (companyProfile == null)
        {
            throw new InvalidOperationException("Company profile not found");
        }

        var job = await _unitOfWork.Repository<Job>()
            .FirstOrDefaultAsync(j => j.Id == jobId && j.CompanyProfileId == companyProfile.Id);

        if (job == null)
        {
            throw new InvalidOperationException("Job not found or access denied");
        }

        var applications = await _unitOfWork.Repository<JobApplication>()
            .FindAsync(a => a.JobId == jobId);

        var result = new List<JobApplicationDto>();

        foreach (var app in applications)
        {
            var candidateProfile = await _unitOfWork.Repository<CandidateProfile>()
                .GetByIdAsync(app.CandidateProfileId);

            result.Add(new JobApplicationDto
            {
                Id = app.Id,
                JobId = app.JobId,
                JobTitle = job.Title,
                CompanyName = companyProfile.CompanyName,
                CandidateProfileId = app.CandidateProfileId,
                CandidateName = candidateProfile?.FullName ?? "Unknown",
                Status = app.Status,
                AppliedDate = app.AppliedDate,
                UpdatedDate = app.UpdatedDate,
                CoverLetter = app.CoverLetter
            });
        }

        return result;
    }

    public async Task<JobApplicationDto> UpdateApplicationStatusAsync(int applicationId, string recruiterId, UpdateJobApplicationStatusDto updateDto)
    {
        var companyProfile = await _unitOfWork.Repository<CompanyProfile>()
            .FirstOrDefaultAsync(c => c.UserId == recruiterId);

        if (companyProfile == null)
        {
            throw new InvalidOperationException("Company profile not found");
        }

        var application = await _unitOfWork.Repository<JobApplication>().GetByIdAsync(applicationId);
        if (application == null)
        {
            throw new InvalidOperationException("Application not found");
        }

        var job = await _unitOfWork.Repository<Job>()
            .FirstOrDefaultAsync(j => j.Id == application.JobId && j.CompanyProfileId == companyProfile.Id);

        if (job == null)
        {
            throw new InvalidOperationException("Access denied - you can only update applications for your own jobs");
        }

        application.Status = updateDto.Status;
        application.UpdatedDate = DateTime.UtcNow;

        _unitOfWork.Repository<JobApplication>().Update(application);
        await _unitOfWork.SaveChangesAsync();

        return await GetApplicationByIdAsync(applicationId) ?? throw new InvalidOperationException("Failed to update application");
    }

    public async Task<JobApplicationDto?> GetApplicationByIdAsync(int applicationId)
    {
        var application = await _unitOfWork.Repository<JobApplication>().GetByIdAsync(applicationId);
        if (application == null)
        {
            return null;
        }

        var job = await _unitOfWork.Repository<Job>().GetByIdAsync(application.JobId);
        var candidateProfile = await _unitOfWork.Repository<CandidateProfile>()
            .GetByIdAsync(application.CandidateProfileId);
        
        var companyProfile = job != null ? await _unitOfWork.Repository<CompanyProfile>()
            .GetByIdAsync(job.CompanyProfileId) : null;

        return new JobApplicationDto
        {
            Id = application.Id,
            JobId = application.JobId,
            JobTitle = job?.Title ?? "Unknown",
            CompanyName = companyProfile?.CompanyName ?? "Unknown",
            CandidateProfileId = application.CandidateProfileId,
            CandidateName = candidateProfile?.FullName ?? "Unknown",
            Status = application.Status,
            AppliedDate = application.AppliedDate,
            UpdatedDate = application.UpdatedDate,
            CoverLetter = application.CoverLetter
        };
    }
}
