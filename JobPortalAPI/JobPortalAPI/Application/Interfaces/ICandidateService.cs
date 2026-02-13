using JobPortalAPI.Application.DTOs.Candidate;

namespace JobPortalAPI.Application.Interfaces;

public interface ICandidateService
{
    Task<CandidateProfileDto> CreateProfileAsync(string userId, CreateCandidateProfileDto createDto);
    Task<CandidateProfileDto> UpdateProfileAsync(string userId, UpdateCandidateProfileDto updateDto);
    Task<CandidateProfileDto?> GetProfileByUserIdAsync(string userId);
    Task<EducationDto> AddEducationAsync(string userId, CreateEducationDto createDto);
    Task<bool> RemoveEducationAsync(string userId, int educationId);
    Task<SkillDto> AddSkillAsync(string userId, CreateSkillDto createDto);
    Task<bool> RemoveSkillAsync(string userId, int skillId);
}
