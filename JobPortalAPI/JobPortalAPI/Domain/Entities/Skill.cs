namespace JobPortalAPI.Domain.Entities;

public class Skill
{
    public int Id { get; set; }
    public int CandidateProfileId { get; set; }
    public string SkillName { get; set; } = null!;
    public string ProficiencyLevel { get; set; } = null!; // Beginner, Intermediate, Advanced, Expert
    
    public CandidateProfile CandidateProfile { get; set; } = null!;
}
