using JobPortalAPI.Application.DTOs.Interview;
using JobPortalAPI.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace JobPortalAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class InterviewsController : ControllerBase
{
    private readonly IInterviewService _interviewService;

    public InterviewsController(IInterviewService interviewService)
    {
        _interviewService = interviewService;
    }

    [HttpPost]
    [Authorize(Roles = "Recruiter")]
    public async Task<ActionResult<InterviewDto>> ScheduleInterview([FromBody] ScheduleInterviewDto scheduleDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var result = await _interviewService.ScheduleInterviewAsync(userId, scheduleDto);
            return CreatedAtAction(nameof(GetMyInterviews), result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Recruiter")]
    public async Task<ActionResult<InterviewDto>> UpdateInterview(int id, [FromBody] UpdateInterviewDto updateDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var result = await _interviewService.UpdateInterviewAsync(id, userId, updateDto);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("my-interviews")]
    public async Task<ActionResult<IEnumerable<InterviewDto>>> GetMyInterviews()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId == null)
        {
            return Unauthorized();
        }

        var userRole = User.FindFirst(ClaimTypes.Role)?.Value;
        IEnumerable<InterviewDto> result;

        if (userRole == "Recruiter")
        {
            result = await _interviewService.GetInterviewsByRecruiterAsync(userId);
        }
        else if (userRole == "Candidate")
        {
            result = await _interviewService.GetInterviewsByCandidateAsync(userId);
        }
        else
        {
            return Forbid();
        }

        return Ok(result);
    }

    [HttpGet("mock-questions")]
    [Authorize(Roles = "Candidate")]
    public async Task<ActionResult<IEnumerable<MockInterviewQuestionDto>>> GetMockQuestions([FromQuery] int count = 5)
    {
        if (count < 1 || count > 20)
        {
            return BadRequest(new { message = "Count must be between 1 and 20" });
        }

        var result = await _interviewService.GetRandomMockQuestionsAsync(count);
        return Ok(result);
    }
}
