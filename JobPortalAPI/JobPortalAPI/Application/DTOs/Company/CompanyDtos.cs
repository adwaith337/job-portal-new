using System.ComponentModel.DataAnnotations;
using JobPortalAPI.Application.Validators;

namespace JobPortalAPI.Application.DTOs.Company;

public class CompanyProfileDto
{
    public int Id { get; set; }
    public string UserId { get; set; } = null!;
    public string CompanyName { get; set; } = null!;
    public string Description { get; set; } = null!;
    public string? Website { get; set; }
    public string Industry { get; set; } = null!;
    public string? LogoUrl { get; set; }
    public bool IsApproved { get; set; }
    public DateTime? ApprovedDate { get; set; }
    public DateTime CreatedDate { get; set; }
}

public class CreateCompanyProfileDto
{
    [Required]
    [StringLength(200)]
    public string CompanyName { get; set; } = null!;

    [Required]
    [StringLength(2000)]
    public string Description { get; set; } = null!;

    [Url]
    public string? Website { get; set; }

    [Required]
    [StringLength(100)]
    public string Industry { get; set; } = null!;

    [UrlOrDataUri]
    public string? LogoUrl { get; set; }
}

public class UpdateCompanyProfileDto
{
    [Required]
    [StringLength(200)]
    public string CompanyName { get; set; } = null!;

    [Required]
    [StringLength(2000)]
    public string Description { get; set; } = null!;

    [Url]
    public string? Website { get; set; }

    [Required]
    [StringLength(100)]
    public string Industry { get; set; } = null!;

    [UrlOrDataUri]
    public string? LogoUrl { get; set; }
}
