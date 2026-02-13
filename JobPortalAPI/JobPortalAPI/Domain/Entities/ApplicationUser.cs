using Microsoft.AspNetCore.Identity;

namespace JobPortalAPI.Domain.Entities;

public class ApplicationUser : IdentityUser
{
    public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;
    public string? RefreshToken { get; set; }
    public DateTime RefreshTokenExpiryTime { get; set; }
    
    public CandidateProfile? CandidateProfile { get; set; }
    public CompanyProfile? CompanyProfile { get; set; }
}
