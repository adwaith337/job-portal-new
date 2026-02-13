using JobPortalAPI.Application.DTOs.Job;
using JobPortalAPI.Application.Interfaces;
using JobPortalAPI.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace JobPortalAPI.Application.Services;

public class JobService : IJobService
{
    private readonly IUnitOfWork _unitOfWork;

    public JobService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<JobDto> CreateJobAsync(string recruiterId, CreateJobDto createJobDto)
    {
        var companyProfile = await _unitOfWork.Repository<CompanyProfile>()
            .FirstOrDefaultAsync(c => c.UserId == recruiterId);

        if (companyProfile == null)
        {
            throw new InvalidOperationException("Company profile not found for this recruiter");
        }

        // Check if company is approved
        if (!companyProfile.IsApproved)
        {
            throw new InvalidOperationException("Your company profile must be approved by an admin before you can post jobs. Please wait for admin approval.");
        }

        var job = new Job
        {
            Title = createJobDto.Title,
            Description = createJobDto.Description,
            Requirements = createJobDto.Requirements,
            MinSalary = createJobDto.MinSalary,
            MaxSalary = createJobDto.MaxSalary,
            Location = createJobDto.Location,
            ExpiryDate = createJobDto.ExpiryDate,
            CompanyProfileId = companyProfile.Id
        };

        await _unitOfWork.Repository<Job>().AddAsync(job);
        await _unitOfWork.SaveChangesAsync();

        foreach (var reqDto in createJobDto.JobRequirements)
        {
            var jobRequirement = new JobRequirement
            {
                JobId = job.Id,
                Degree = reqDto.Degree,
                FieldOfStudy = reqDto.FieldOfStudy,
                MinYearOfCompletion = reqDto.MinYearOfCompletion,
                MinCGPA = reqDto.MinCGPA
            };
            await _unitOfWork.Repository<JobRequirement>().AddAsync(jobRequirement);
        }

        await _unitOfWork.SaveChangesAsync();

        return await GetJobByIdAsync(job.Id) ?? throw new InvalidOperationException("Failed to create job");
    }

    public async Task<JobDto> UpdateJobAsync(int jobId, string recruiterId, UpdateJobDto updateJobDto)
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

        job.Title = updateJobDto.Title;
        job.Description = updateJobDto.Description;
        job.Requirements = updateJobDto.Requirements;
        job.MinSalary = updateJobDto.MinSalary;
        job.MaxSalary = updateJobDto.MaxSalary;
        job.Location = updateJobDto.Location;
        job.ExpiryDate = updateJobDto.ExpiryDate;
        job.IsActive = updateJobDto.IsActive;

        _unitOfWork.Repository<Job>().Update(job);

        var existingRequirements = await _unitOfWork.Repository<JobRequirement>()
            .FindAsync(jr => jr.JobId == jobId);

        foreach (var req in existingRequirements)
        {
            _unitOfWork.Repository<JobRequirement>().Remove(req);
        }

        foreach (var reqDto in updateJobDto.JobRequirements)
        {
            var jobRequirement = new JobRequirement
            {
                JobId = job.Id,
                Degree = reqDto.Degree,
                FieldOfStudy = reqDto.FieldOfStudy,
                MinYearOfCompletion = reqDto.MinYearOfCompletion,
                MinCGPA = reqDto.MinCGPA
            };
            await _unitOfWork.Repository<JobRequirement>().AddAsync(jobRequirement);
        }

        await _unitOfWork.SaveChangesAsync();

        return await GetJobByIdAsync(job.Id) ?? throw new InvalidOperationException("Failed to update job");
    }

    public async Task<bool> DeleteJobAsync(int jobId, string recruiterId)
    {
        var companyProfile = await _unitOfWork.Repository<CompanyProfile>()
            .FirstOrDefaultAsync(c => c.UserId == recruiterId);

        if (companyProfile == null)
        {
            return false;
        }

        var job = await _unitOfWork.Repository<Job>()
            .FirstOrDefaultAsync(j => j.Id == jobId && j.CompanyProfileId == companyProfile.Id);

        if (job == null)
        {
            return false;
        }

        _unitOfWork.Repository<Job>().Remove(job);
        await _unitOfWork.SaveChangesAsync();

        return true;
    }

    public async Task<JobDto?> GetJobByIdAsync(int jobId)
    {
        var jobs = await _unitOfWork.Repository<Job>().FindAsync(j => j.Id == jobId);
        var job = jobs.FirstOrDefault();
        
        if (job == null)
        {
            return null;
        }

        var companyProfile = await _unitOfWork.Repository<CompanyProfile>()
            .GetByIdAsync(job.CompanyProfileId);

        var jobRequirements = await _unitOfWork.Repository<JobRequirement>()
            .FindAsync(jr => jr.JobId == jobId);

        return MapToDto(job, companyProfile?.CompanyName ?? "Unknown", jobRequirements);
    }

    public async Task<IEnumerable<JobDto>> GetAllJobsAsync()
    {
        var jobs = await _unitOfWork.Repository<Job>().GetAllAsync();
        var result = new List<JobDto>();

        foreach (var job in jobs.Where(j => j.IsActive))
        {
            var companyProfile = await _unitOfWork.Repository<CompanyProfile>()
                .GetByIdAsync(job.CompanyProfileId);

            var jobRequirements = await _unitOfWork.Repository<JobRequirement>()
                .FindAsync(jr => jr.JobId == job.Id);

            result.Add(MapToDto(job, companyProfile?.CompanyName ?? "Unknown", jobRequirements));
        }

        return result;
    }

    public async Task<IEnumerable<JobDto>> GetJobsByRecruiterAsync(string recruiterId)
    {
        var companyProfile = await _unitOfWork.Repository<CompanyProfile>()
            .FirstOrDefaultAsync(c => c.UserId == recruiterId);

        if (companyProfile == null)
        {
            return Enumerable.Empty<JobDto>();
        }

        var jobs = await _unitOfWork.Repository<Job>()
            .FindAsync(j => j.CompanyProfileId == companyProfile.Id);

        var result = new List<JobDto>();

        foreach (var job in jobs)
        {
            var jobRequirements = await _unitOfWork.Repository<JobRequirement>()
                .FindAsync(jr => jr.JobId == job.Id);

            result.Add(MapToDto(job, companyProfile.CompanyName, jobRequirements));
        }

        return result;
    }

    public async Task<IEnumerable<JobDto>> GetFilteredJobsAsync(JobFilterDto filterDto)
    {
        var jobs = await _unitOfWork.Repository<Job>().GetAllAsync();
        var filteredJobs = jobs.Where(j => j.IsActive);

        if (!string.IsNullOrEmpty(filterDto.Title))
        {
            filteredJobs = filteredJobs.Where(j => j.Title.Contains(filterDto.Title, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrEmpty(filterDto.Location))
        {
            filteredJobs = filteredJobs.Where(j => j.Location.Contains(filterDto.Location, StringComparison.OrdinalIgnoreCase));
        }

        if (filterDto.MinSalary.HasValue)
        {
            filteredJobs = filteredJobs.Where(j => j.MaxSalary >= filterDto.MinSalary.Value);
        }

        if (filterDto.MaxSalary.HasValue)
        {
            filteredJobs = filteredJobs.Where(j => j.MinSalary <= filterDto.MaxSalary.Value);
        }

        var result = new List<JobDto>();

        foreach (var job in filteredJobs)
        {
            var companyProfile = await _unitOfWork.Repository<CompanyProfile>()
                .GetByIdAsync(job.CompanyProfileId);

            var jobRequirements = await _unitOfWork.Repository<JobRequirement>()
                .FindAsync(jr => jr.JobId == job.Id);

            if (!string.IsNullOrEmpty(filterDto.Degree))
            {
                if (!jobRequirements.Any(jr => jr.Degree.Equals(filterDto.Degree, StringComparison.OrdinalIgnoreCase)))
                {
                    continue;
                }
            }

            result.Add(MapToDto(job, companyProfile?.CompanyName ?? "Unknown", jobRequirements));
        }

        return result;
    }

    public async Task<IEnumerable<JobDto>> GetEligibleJobsForCandidateAsync(int candidateProfileId)
    {
        var candidateProfile = await _unitOfWork.Repository<CandidateProfile>()
            .GetByIdAsync(candidateProfileId);

        if (candidateProfile == null)
        {
            return Enumerable.Empty<JobDto>();
        }

        var candidateEducations = await _unitOfWork.Repository<Education>()
            .FindAsync(e => e.CandidateProfileId == candidateProfileId);

        var jobs = await _unitOfWork.Repository<Job>()
            .FindAsync(j => j.IsActive);

        var eligibleJobs = new List<JobDto>();

        foreach (var job in jobs)
        {
            var jobRequirements = await _unitOfWork.Repository<JobRequirement>()
                .FindAsync(jr => jr.JobId == job.Id);

            if (!jobRequirements.Any())
            {
                var companyProfile = await _unitOfWork.Repository<CompanyProfile>()
                    .GetByIdAsync(job.CompanyProfileId);
                eligibleJobs.Add(MapToDto(job, companyProfile?.CompanyName ?? "Unknown", jobRequirements));
                continue;
            }

            bool isEligible = false;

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
                    isEligible = true;
                    break;
                }
            }

            if (isEligible)
            {
                var companyProfile = await _unitOfWork.Repository<CompanyProfile>()
                    .GetByIdAsync(job.CompanyProfileId);
                eligibleJobs.Add(MapToDto(job, companyProfile?.CompanyName ?? "Unknown", jobRequirements));
            }
        }

        return eligibleJobs;
    }

    private static JobDto MapToDto(Job job, string companyName, IEnumerable<JobRequirement> jobRequirements)
    {
        return new JobDto
        {
            Id = job.Id,
            Title = job.Title,
            Description = job.Description,
            Requirements = job.Requirements,
            MinSalary = job.MinSalary,
            MaxSalary = job.MaxSalary,
            Location = job.Location,
            PostingDate = job.PostingDate,
            ExpiryDate = job.ExpiryDate,
            IsActive = job.IsActive,
            CompanyName = companyName,
            JobRequirements = jobRequirements.Select(jr => new JobRequirementDto
            {
                Id = jr.Id,
                Degree = jr.Degree,
                FieldOfStudy = jr.FieldOfStudy,
                MinYearOfCompletion = jr.MinYearOfCompletion,
                MinCGPA = jr.MinCGPA
            }).ToList()
        };
    }
}
