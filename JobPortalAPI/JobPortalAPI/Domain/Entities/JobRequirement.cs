namespace JobPortalAPI.Domain.Entities;

public class JobRequirement
{
    public int Id { get; set; }
    public int JobId { get; set; }
    public string Degree { get; set; } = null!;
    public string? FieldOfStudy { get; set; }
    public int? MinYearOfCompletion { get; set; }
    public decimal? MinCGPA { get; set; }
    
    public Job Job { get; set; } = null!;
}
