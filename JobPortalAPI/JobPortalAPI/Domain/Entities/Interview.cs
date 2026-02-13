namespace JobPortalAPI.Domain.Entities;

public class Interview
{
    public int Id { get; set; }
    public int ApplicationId { get; set; }
    public DateTime ScheduledTime { get; set; }
    public string? MeetingLink { get; set; }
    public string? Feedback { get; set; }
    public InterviewType Type { get; set; }
    public InterviewStatus Status { get; set; } = InterviewStatus.Scheduled;
    public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
    
    public JobApplication Application { get; set; } = null!;
}

public enum InterviewType
{
    Mock,
    Real
}

public enum InterviewStatus
{
    Scheduled,
    Completed,
    Cancelled,
    NoShow
}
