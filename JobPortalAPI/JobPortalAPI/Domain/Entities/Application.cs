namespace JobPortalAPI.Domain.Entities;

public class JobApplication
{
    public int Id { get; set; }
    public int JobId { get; set; }
    public int CandidateProfileId { get; set; }
    public ApplicationStatus Status { get; set; } = ApplicationStatus.Applied;
    public DateTime AppliedDate { get; set; } = DateTime.UtcNow;
    public string? CoverLetter { get; set; }
    public DateTime? UpdatedDate { get; set; }
    
    public Job Job { get; set; } = null!;
    public CandidateProfile CandidateProfile { get; set; } = null!;
    public Interview? Interview { get; set; }
}

public enum ApplicationStatus
{
    Applied,
    Shortlisted,
    InterviewScheduled,
    Rejected,
    Accepted
}
