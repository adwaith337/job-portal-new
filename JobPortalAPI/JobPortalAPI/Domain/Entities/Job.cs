namespace JobPortalAPI.Domain.Entities;

public class Job
{
    public int Id { get; set; }
    public string Title { get; set; } = null!;
    public string Description { get; set; } = null!;
    public string Requirements { get; set; } = null!;
    public decimal MinSalary { get; set; }
    public decimal MaxSalary { get; set; }
    public string Location { get; set; } = null!;
    public DateTime PostingDate { get; set; } = DateTime.UtcNow;
    public DateTime? ExpiryDate { get; set; }
    public bool IsActive { get; set; } = true;
    public int CompanyProfileId { get; set; }
    
    public CompanyProfile CompanyProfile { get; set; } = null!;
    public ICollection<JobRequirement> JobRequirements { get; set; } = new List<JobRequirement>();
    public ICollection<JobApplication> Applications { get; set; } = new List<JobApplication>();
}
