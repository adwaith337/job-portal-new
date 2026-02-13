using JobPortalAPI.Application.DTOs.MockInterview;
using JobPortalAPI.Application.Interfaces;
using JobPortalAPI.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JobPortalAPI.Controllers;

[Authorize(Roles = "Recruiter,Admin")]
[ApiController]
[Route("api/[controller]")]
public class MockQuestionsController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;

    public MockQuestionsController(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllQuestions([FromQuery] string? category = null, [FromQuery] string? difficulty = null)
    {
        var questions = await _unitOfWork.Repository<MockInterviewQuestion>().GetAllAsync();

        if (!string.IsNullOrEmpty(category))
        {
            questions = questions.Where(q => q.Category.Equals(category, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrEmpty(difficulty))
        {
            questions = questions.Where(q => q.DifficultyLevel.Equals(difficulty, StringComparison.OrdinalIgnoreCase));
        }

        return Ok(questions.OrderBy(q => q.Category).ThenBy(q => q.DifficultyLevel));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetQuestion(int id)
    {
        var question = await _unitOfWork.Repository<MockInterviewQuestion>().GetByIdAsync(id);
        if (question == null)
        {
            return NotFound(new { message = "Question not found" });
        }

        return Ok(question);
    }

    [HttpPost]
    public async Task<IActionResult> CreateQuestion([FromBody] CreateMockQuestionDto dto)
    {
        var question = new MockInterviewQuestion
        {
            Question = dto.Question,
            Category = dto.Category,
            DifficultyLevel = dto.DifficultyLevel,
            OptionA = dto.OptionA,
            OptionB = dto.OptionB,
            OptionC = dto.OptionC,
            OptionD = dto.OptionD,
            CorrectAnswer = dto.CorrectAnswer,
            SampleAnswer = dto.SampleAnswer,
            Explanation = dto.Explanation,
            IsActive = true
        };

        await _unitOfWork.Repository<MockInterviewQuestion>().AddAsync(question);
        await _unitOfWork.SaveChangesAsync();

        return CreatedAtAction(nameof(GetQuestion), new { id = question.Id }, question);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateQuestion(int id, [FromBody] UpdateMockQuestionDto dto)
    {
        var question = await _unitOfWork.Repository<MockInterviewQuestion>().GetByIdAsync(id);
        if (question == null)
        {
            return NotFound(new { message = "Question not found" });
        }

        question.Question = dto.Question;
        question.Category = dto.Category;
        question.DifficultyLevel = dto.DifficultyLevel;
        question.OptionA = dto.OptionA;
        question.OptionB = dto.OptionB;
        question.OptionC = dto.OptionC;
        question.OptionD = dto.OptionD;
        question.CorrectAnswer = dto.CorrectAnswer;
        question.SampleAnswer = dto.SampleAnswer;
        question.Explanation = dto.Explanation;

        _unitOfWork.Repository<MockInterviewQuestion>().Update(question);
        await _unitOfWork.SaveChangesAsync();

        return Ok(question);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteQuestion(int id)
    {
        var question = await _unitOfWork.Repository<MockInterviewQuestion>().GetByIdAsync(id);
        if (question == null)
        {
            return NotFound(new { message = "Question not found" });
        }

        _unitOfWork.Repository<MockInterviewQuestion>().Remove(question);
        await _unitOfWork.SaveChangesAsync();

        return Ok(new { message = "Question deleted successfully" });
    }

    [HttpPatch("{id}/toggle-status")]
    public async Task<IActionResult> ToggleQuestionStatus(int id)
    {
        var question = await _unitOfWork.Repository<MockInterviewQuestion>().GetByIdAsync(id);
        if (question == null)
        {
            return NotFound(new { message = "Question not found" });
        }

        question.IsActive = !question.IsActive;
        _unitOfWork.Repository<MockInterviewQuestion>().Update(question);
        await _unitOfWork.SaveChangesAsync();

        return Ok(new { message = $"Question {(question.IsActive ? "activated" : "deactivated")} successfully", isActive = question.IsActive });
    }

    [HttpGet("statistics")]
    public async Task<IActionResult> GetStatistics()
    {
        var questions = await _unitOfWork.Repository<MockInterviewQuestion>().GetAllAsync();

        var stats = new
        {
            total = questions.Count(),
            active = questions.Count(q => q.IsActive),
            inactive = questions.Count(q => !q.IsActive),
            multipleChoice = questions.Count(q => q.OptionA != null),
            openEnded = questions.Count(q => q.OptionA == null),
            byCategory = questions.GroupBy(q => q.Category).Select(g => new { category = g.Key, count = g.Count() }),
            byDifficulty = questions.GroupBy(q => q.DifficultyLevel).Select(g => new { difficulty = g.Key, count = g.Count() })
        };

        return Ok(stats);
    }
}
