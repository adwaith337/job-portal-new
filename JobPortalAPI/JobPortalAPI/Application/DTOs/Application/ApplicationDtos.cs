using JobPortalAPI.Domain.Entities;
using System.ComponentModel.DataAnnotations;

namespace JobPortalAPI.Application.DTOs.Application;

public class JobApplicationDto
{
    public int Id { get; set; }
    public int JobId { get; set; }
    public string JobTitle { get; set; } = null!;
    public string CompanyName { get; set; } = null!;
    public int CandidateProfileId { get; set; }
    public string CandidateName { get; set; } = null!;
    public ApplicationStatus Status { get; set; }
    public DateTime AppliedDate { get; set; }
    public DateTime? UpdatedDate { get; set; }
    public string? CoverLetter { get; set; }
}

public class CreateJobApplicationDto
{
    [Required]
    public int JobId { get; set; }

    [StringLength(2000)]
    public string? CoverLetter { get; set; }
}

public class UpdateJobApplicationStatusDto
{
    [Required]
    public ApplicationStatus Status { get; set; }
}
