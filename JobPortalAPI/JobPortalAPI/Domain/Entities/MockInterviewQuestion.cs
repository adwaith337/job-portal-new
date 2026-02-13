namespace JobPortalAPI.Domain.Entities;

public class MockInterviewQuestion
{
    public int Id { get; set; }
    public string Question { get; set; } = null!;
    public string Category { get; set; } = null!; // Technical, Behavioral, HR, etc.
    public string DifficultyLevel { get; set; } = null!; // Easy, Medium, Hard
    
    // Multiple Choice Options (stored as JSON string)
    public string? OptionA { get; set; }
    public string? OptionB { get; set; }
    public string? OptionC { get; set; }
    public string? OptionD { get; set; }
    
    // Correct answer (A, B, C, or D)
    public string? CorrectAnswer { get; set; }
    
    // For non-MCQ questions, use this for sample answer
    public string? SampleAnswer { get; set; }
    
    // Explanation for the answer
    public string? Explanation { get; set; }
    
    public bool IsActive { get; set; } = true;
}
