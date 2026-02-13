using System.ComponentModel.DataAnnotations;

namespace JobPortalAPI.Application.DTOs.Job;

public class JobDto
{
    public int Id { get; set; }
    public string Title { get; set; } = null!;
    public string Description { get; set; } = null!;
    public string Requirements { get; set; } = null!;
    public decimal MinSalary { get; set; }
    public decimal MaxSalary { get; set; }
    public string Location { get; set; } = null!;
    public DateTime PostingDate { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public bool IsActive { get; set; }
    public string CompanyName { get; set; } = null!;
    public List<JobRequirementDto> JobRequirements { get; set; } = new();
}

public class CreateJobDto
{
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = null!;

    [Required]
    [StringLength(5000)]
    public string Description { get; set; } = null!;

    [Required]
    [StringLength(2000)]
    public string Requirements { get; set; } = null!;

    [Required]
    [Range(0, double.MaxValue)]
    public decimal MinSalary { get; set; }

    [Required]
    [Range(0, double.MaxValue)]
    public decimal MaxSalary { get; set; }

    [Required]
    [StringLength(200)]
    public string Location { get; set; } = null!;

    public DateTime? ExpiryDate { get; set; }

    public List<CreateJobRequirementDto> JobRequirements { get; set; } = new();
}

public class UpdateJobDto
{
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = null!;

    [Required]
    [StringLength(5000)]
    public string Description { get; set; } = null!;

    [Required]
    [StringLength(2000)]
    public string Requirements { get; set; } = null!;

    [Required]
    [Range(0, double.MaxValue)]
    public decimal MinSalary { get; set; }

    [Required]
    [Range(0, double.MaxValue)]
    public decimal MaxSalary { get; set; }

    [Required]
    [StringLength(200)]
    public string Location { get; set; } = null!;

    public DateTime? ExpiryDate { get; set; }
    public bool IsActive { get; set; }

    public List<CreateJobRequirementDto> JobRequirements { get; set; } = new();
}

public class JobRequirementDto
{
    public int Id { get; set; }
    public string Degree { get; set; } = null!;
    public string? FieldOfStudy { get; set; }
    public int? MinYearOfCompletion { get; set; }
    public decimal? MinCGPA { get; set; }
}

public class CreateJobRequirementDto
{
    [Required]
    [StringLength(100)]
    public string Degree { get; set; } = null!;

    [StringLength(100)]
    public string? FieldOfStudy { get; set; }

    [Range(1950, 2100)]
    public int? MinYearOfCompletion { get; set; }

    [Range(0, 10)]
    public decimal? MinCGPA { get; set; }
}

public class JobFilterDto
{
    public string? Title { get; set; }
    public string? Location { get; set; }
    public decimal? MinSalary { get; set; }
    public decimal? MaxSalary { get; set; }
    public string? Degree { get; set; }
}
