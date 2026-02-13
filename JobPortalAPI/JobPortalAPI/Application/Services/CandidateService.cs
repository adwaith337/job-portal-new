using JobPortalAPI.Application.DTOs.Candidate;
using JobPortalAPI.Application.Interfaces;
using JobPortalAPI.Domain.Entities;

namespace JobPortalAPI.Application.Services;

public class CandidateService : ICandidateService
{
    private readonly IUnitOfWork _unitOfWork;

    public CandidateService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<CandidateProfileDto> CreateProfileAsync(string userId, CreateCandidateProfileDto createDto)
    {
        var existingProfile = await _unitOfWork.Repository<CandidateProfile>()
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (existingProfile != null)
        {
            throw new InvalidOperationException("Profile already exists for this user");
        }

        var profile = new CandidateProfile
        {
            UserId = userId,
            FullName = createDto.FullName,
            Age = createDto.Age,
            Address = createDto.Address,
            ProfilePhotoUrl = createDto.ProfilePhotoUrl,
            ResumeUrl = createDto.ResumeUrl
        };

        await _unitOfWork.Repository<CandidateProfile>().AddAsync(profile);
        await _unitOfWork.SaveChangesAsync();

        return await GetProfileByUserIdAsync(userId) ?? throw new InvalidOperationException("Failed to create profile");
    }

    public async Task<CandidateProfileDto> UpdateProfileAsync(string userId, UpdateCandidateProfileDto updateDto)
    {
        var profile = await _unitOfWork.Repository<CandidateProfile>()
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (profile == null)
        {
            throw new InvalidOperationException("Profile not found");
        }

        profile.FullName = updateDto.FullName;
        profile.Age = updateDto.Age;
        profile.Address = updateDto.Address;
        profile.ProfilePhotoUrl = updateDto.ProfilePhotoUrl;
        profile.ResumeUrl = updateDto.ResumeUrl;
        profile.UpdatedDate = DateTime.UtcNow;

        _unitOfWork.Repository<CandidateProfile>().Update(profile);
        await _unitOfWork.SaveChangesAsync();

        return await GetProfileByUserIdAsync(userId) ?? throw new InvalidOperationException("Failed to update profile");
    }

    public async Task<CandidateProfileDto?> GetProfileByUserIdAsync(string userId)
    {
        var profile = await _unitOfWork.Repository<CandidateProfile>()
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (profile == null)
        {
            return null;
        }

        var educations = await _unitOfWork.Repository<Education>()
            .FindAsync(e => e.CandidateProfileId == profile.Id);

        var skills = await _unitOfWork.Repository<Skill>()
            .FindAsync(s => s.CandidateProfileId == profile.Id);

        return new CandidateProfileDto
        {
            Id = profile.Id,
            UserId = profile.UserId,
            FullName = profile.FullName,
            Age = profile.Age,
            Address = profile.Address,
            ProfilePhotoUrl = profile.ProfilePhotoUrl,
            ResumeUrl = profile.ResumeUrl,
            Qualifications = educations.Select(e => new EducationDto
            {
                Id = e.Id,
                Degree = e.Degree,
                FieldOfStudy = e.FieldOfStudy,
                Institution = e.Institution,
                YearOfCompletion = e.YearOfCompletion,
                CGPA = e.CGPA
            }).ToList(),
            Skills = skills.Select(s => new SkillDto
            {
                Id = s.Id,
                SkillName = s.SkillName,
                ProficiencyLevel = s.ProficiencyLevel
            }).ToList()
        };
    }

    public async Task<EducationDto> AddEducationAsync(string userId, CreateEducationDto createDto)
    {
        var profile = await _unitOfWork.Repository<CandidateProfile>()
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (profile == null)
        {
            throw new InvalidOperationException("Candidate profile not found");
        }

        var education = new Education
        {
            CandidateProfileId = profile.Id,
            Degree = createDto.Degree,
            FieldOfStudy = createDto.FieldOfStudy,
            Institution = createDto.Institution,
            YearOfCompletion = createDto.YearOfCompletion,
            CGPA = createDto.CGPA
        };

        await _unitOfWork.Repository<Education>().AddAsync(education);
        await _unitOfWork.SaveChangesAsync();

        return new EducationDto
        {
            Id = education.Id,
            Degree = education.Degree,
            FieldOfStudy = education.FieldOfStudy,
            Institution = education.Institution,
            YearOfCompletion = education.YearOfCompletion,
            CGPA = education.CGPA
        };
    }

    public async Task<bool> RemoveEducationAsync(string userId, int educationId)
    {
        var profile = await _unitOfWork.Repository<CandidateProfile>()
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (profile == null)
        {
            return false;
        }

        var education = await _unitOfWork.Repository<Education>()
            .FirstOrDefaultAsync(e => e.Id == educationId && e.CandidateProfileId == profile.Id);

        if (education == null)
        {
            return false;
        }

        _unitOfWork.Repository<Education>().Remove(education);
        await _unitOfWork.SaveChangesAsync();

        return true;
    }

    public async Task<SkillDto> AddSkillAsync(string userId, CreateSkillDto createDto)
    {
        var profile = await _unitOfWork.Repository<CandidateProfile>()
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (profile == null)
        {
            throw new InvalidOperationException("Candidate profile not found");
        }

        var skill = new Skill
        {
            CandidateProfileId = profile.Id,
            SkillName = createDto.SkillName,
            ProficiencyLevel = createDto.ProficiencyLevel
        };

        await _unitOfWork.Repository<Skill>().AddAsync(skill);
        await _unitOfWork.SaveChangesAsync();

        return new SkillDto
        {
            Id = skill.Id,
            SkillName = skill.SkillName,
            ProficiencyLevel = skill.ProficiencyLevel
        };
    }

    public async Task<bool> RemoveSkillAsync(string userId, int skillId)
    {
        var profile = await _unitOfWork.Repository<CandidateProfile>()
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (profile == null)
        {
            return false;
        }

        var skill = await _unitOfWork.Repository<Skill>()
            .FirstOrDefaultAsync(s => s.Id == skillId && s.CandidateProfileId == profile.Id);

        if (skill == null)
        {
            return false;
        }

        _unitOfWork.Repository<Skill>().Remove(skill);
        await _unitOfWork.SaveChangesAsync();

        return true;
    }
}
