using JobPortalAPI.Domain.Entities;
using System.ComponentModel.DataAnnotations;

namespace JobPortalAPI.Application.DTOs.Interview;

public class InterviewDto
{
    public int Id { get; set; }
    public int ApplicationId { get; set; }
    public string JobTitle { get; set; } = null!;
    public string CandidateName { get; set; } = null!;
    public DateTime ScheduledTime { get; set; }
    public string? MeetingLink { get; set; }
    public string? Feedback { get; set; }
    public InterviewType Type { get; set; }
    public InterviewStatus Status { get; set; }
}

public class ScheduleInterviewDto
{
    [Required]
    public int ApplicationId { get; set; }

    [Required]
    public DateTime ScheduledTime { get; set; }

    [Url]
    public string? MeetingLink { get; set; }

    [Required]
    public InterviewType Type { get; set; }
}

public class UpdateInterviewDto
{
    [Required]
    public DateTime ScheduledTime { get; set; }

    [Url]
    public string? MeetingLink { get; set; }

    [StringLength(2000)]
    public string? Feedback { get; set; }

    [Required]
    public InterviewStatus Status { get; set; }
}

public class MockInterviewQuestionDto
{
    public int Id { get; set; }
    public string Question { get; set; } = null!;
    public string Category { get; set; } = null!;
    public string DifficultyLevel { get; set; } = null!;
    
    // MCQ Options
    public string? OptionA { get; set; }
    public string? OptionB { get; set; }
    public string? OptionC { get; set; }
    public string? OptionD { get; set; }
    public string? CorrectAnswer { get; set; }
    
    // Additional Info
    public string? SampleAnswer { get; set; }
    public string? Explanation { get; set; }
}
