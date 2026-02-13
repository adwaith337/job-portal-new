namespace JobPortalAPI.Domain.Entities;

public class CandidateProfile
{
    public int Id { get; set; }
    public string UserId { get; set; } = null!;
    public string FullName { get; set; } = null!;
    public int Age { get; set; }
    public string Address { get; set; } = null!;
    public string? ProfilePhotoUrl { get; set; }
    public string? ResumeUrl { get; set; }
    public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedDate { get; set; }
    
    public ApplicationUser User { get; set; } = null!;
    public ICollection<Education> Qualifications { get; set; } = new List<Education>();
    public ICollection<Skill> Skills { get; set; } = new List<Skill>();
    public ICollection<JobApplication> Applications { get; set; } = new List<JobApplication>();
}
