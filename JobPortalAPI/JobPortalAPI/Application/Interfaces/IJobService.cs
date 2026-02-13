using JobPortalAPI.Application.DTOs.Job;

namespace JobPortalAPI.Application.Interfaces;

public interface IJobService
{
    Task<JobDto> CreateJobAsync(string recruiterId, CreateJobDto createJobDto);
    Task<JobDto> UpdateJobAsync(int jobId, string recruiterId, UpdateJobDto updateJobDto);
    Task<bool> DeleteJobAsync(int jobId, string recruiterId);
    Task<JobDto?> GetJobByIdAsync(int jobId);
    Task<IEnumerable<JobDto>> GetAllJobsAsync();
    Task<IEnumerable<JobDto>> GetJobsByRecruiterAsync(string recruiterId);
    Task<IEnumerable<JobDto>> GetFilteredJobsAsync(JobFilterDto filterDto);
    Task<IEnumerable<JobDto>> GetEligibleJobsForCandidateAsync(int candidateProfileId);
}
