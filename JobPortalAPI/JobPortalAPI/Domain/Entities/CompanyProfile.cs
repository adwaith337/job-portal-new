namespace JobPortalAPI.Domain.Entities;

public class CompanyProfile
{
    public int Id { get; set; }
    public string UserId { get; set; } = null!;
    public string CompanyName { get; set; } = null!;
    public string Description { get; set; } = null!;
    public string? Website { get; set; }
    public string Industry { get; set; } = null!;
    public string? LogoUrl { get; set; }
    public bool IsApproved { get; set; } = false; // Requires admin approval
    public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedDate { get; set; }
    public DateTime? ApprovedDate { get; set; }
    public string? ApprovedByUserId { get; set; } // Admin who approved
    
    public ApplicationUser User { get; set; } = null!;
    public ICollection<Job> Jobs { get; set; } = new List<Job>();
}
