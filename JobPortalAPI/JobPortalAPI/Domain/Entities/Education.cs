namespace JobPortalAPI.Domain.Entities;

public class Education
{
    public int Id { get; set; }
    public int CandidateProfileId { get; set; }
    public string Degree { get; set; } = null!;
    public string FieldOfStudy { get; set; } = null!;
    public string Institution { get; set; } = null!;
    public int YearOfCompletion { get; set; }
    public decimal? CGPA { get; set; }
    
    public CandidateProfile CandidateProfile { get; set; } = null!;
}
