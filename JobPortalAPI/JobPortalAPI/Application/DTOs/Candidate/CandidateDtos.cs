using System.ComponentModel.DataAnnotations;
using JobPortalAPI.Application.Validators;

namespace JobPortalAPI.Application.DTOs.Candidate;

public class CandidateProfileDto
{
    public int Id { get; set; }
    public string UserId { get; set; } = null!;
    public string FullName { get; set; } = null!;
    public int Age { get; set; }
    public string Address { get; set; } = null!;
    public string? ProfilePhotoUrl { get; set; }
    public string? ResumeUrl { get; set; }
    public List<EducationDto> Qualifications { get; set; } = new();
    public List<SkillDto> Skills { get; set; } = new();
}

public class CreateCandidateProfileDto
{
    [Required]
    [StringLength(100)]
    public string FullName { get; set; } = null!;

    [Required]
    [Range(18, 100)]
    public int Age { get; set; }

    [Required]
    [StringLength(500)]
    public string Address { get; set; } = null!;

    [UrlOrDataUri]
    public string? ProfilePhotoUrl { get; set; }

    public string? ResumeUrl { get; set; }
}

public class UpdateCandidateProfileDto
{
    [Required]
    [StringLength(100)]
    public string FullName { get; set; } = null!;

    [Required]
    [Range(18, 100)]
    public int Age { get; set; }

    [Required]
    [StringLength(500)]
    public string Address { get; set; } = null!;

    [UrlOrDataUri]
    public string? ProfilePhotoUrl { get; set; }

    public string? ResumeUrl { get; set; }
}

public class EducationDto
{
    public int Id { get; set; }
    public string Degree { get; set; } = null!;
    public string FieldOfStudy { get; set; } = null!;
    public string Institution { get; set; } = null!;
    public int YearOfCompletion { get; set; }
    public decimal? CGPA { get; set; }
}

public class CreateEducationDto
{
    [Required]
    [StringLength(100)]
    public string Degree { get; set; } = null!;

    [Required]
    [StringLength(100)]
    public string FieldOfStudy { get; set; } = null!;

    [Required]
    [StringLength(200)]
    public string Institution { get; set; } = null!;

    [Required]
    [Range(1950, 2100)]
    public int YearOfCompletion { get; set; }

    [Range(0, 10)]
    public decimal? CGPA { get; set; }
}

public class SkillDto
{
    public int Id { get; set; }
    public string SkillName { get; set; } = null!;
    public string ProficiencyLevel { get; set; } = null!;
}

public class CreateSkillDto
{
    [Required]
    [StringLength(100)]
    public string SkillName { get; set; } = null!;

    [Required]
    [StringLength(50)]
    public string ProficiencyLevel { get; set; } = null!;
}
