using System.ComponentModel.DataAnnotations;

namespace JobPortalAPI.Application.DTOs.MockInterview;

public class CreateMockQuestionDto
{
    [Required]
    [StringLength(1000)]
    public string Question { get; set; } = null!;

    [Required]
    [StringLength(50)]
    public string Category { get; set; } = null!; // Technical, Behavioral, HR

    [Required]
    [StringLength(20)]
    public string DifficultyLevel { get; set; } = null!; // Easy, Medium, Hard

    // Multiple Choice Options (optional - for MCQ questions)
    [StringLength(500)]
    public string? OptionA { get; set; }

    [StringLength(500)]
    public string? OptionB { get; set; }

    [StringLength(500)]
    public string? OptionC { get; set; }

    [StringLength(500)]
    public string? OptionD { get; set; }

    // Correct answer (A, B, C, or D) - required if options provided
    [StringLength(1)]
    [RegularExpression("^[A-D]$", ErrorMessage = "Correct answer must be A, B, C, or D")]
    public string? CorrectAnswer { get; set; }

    // For open-ended questions or additional context
    [StringLength(2000)]
    public string? SampleAnswer { get; set; }

    // Explanation for the correct answer
    [StringLength(2000)]
    public string? Explanation { get; set; }
}

public class UpdateMockQuestionDto
{
    [Required]
    [StringLength(1000)]
    public string Question { get; set; } = null!;

    [Required]
    [StringLength(50)]
    public string Category { get; set; } = null!;

    [Required]
    [StringLength(20)]
    public string DifficultyLevel { get; set; } = null!;

    [StringLength(500)]
    public string? OptionA { get; set; }

    [StringLength(500)]
    public string? OptionB { get; set; }

    [StringLength(500)]
    public string? OptionC { get; set; }

    [StringLength(500)]
    public string? OptionD { get; set; }

    [StringLength(1)]
    [RegularExpression("^[A-D]$", ErrorMessage = "Correct answer must be A, B, C, or D")]
    public string? CorrectAnswer { get; set; }

    [StringLength(2000)]
    public string? SampleAnswer { get; set; }

    [StringLength(2000)]
    public string? Explanation { get; set; }
}

public class MockQuestionDto
{
    public int Id { get; set; }
    public string Question { get; set; } = null!;
    public string Category { get; set; } = null!;
    public string DifficultyLevel { get; set; } = null!;
    public string? OptionA { get; set; }
    public string? OptionB { get; set; }
    public string? OptionC { get; set; }
    public string? OptionD { get; set; }
    public string? CorrectAnswer { get; set; }
    public string? SampleAnswer { get; set; }
    public string? Explanation { get; set; }
    public bool IsActive { get; set; }
}
