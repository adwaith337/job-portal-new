using JobPortalAPI.Application.DTOs.Application;

namespace JobPortalAPI.Application.Interfaces;

public interface IJobApplicationService
{
    Task<JobApplicationDto> ApplyForJobAsync(string userId, CreateJobApplicationDto createDto);
    Task<IEnumerable<JobApplicationDto>> GetCandidateApplicationsAsync(string userId);
    Task<IEnumerable<JobApplicationDto>> GetJobApplicationsAsync(int jobId, string recruiterId);
    Task<JobApplicationDto> UpdateApplicationStatusAsync(int applicationId, string recruiterId, UpdateJobApplicationStatusDto updateDto);
    Task<JobApplicationDto?> GetApplicationByIdAsync(int applicationId);
}
