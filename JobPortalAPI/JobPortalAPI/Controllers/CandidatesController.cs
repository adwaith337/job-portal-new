using JobPortalAPI.Application.DTOs.Candidate;
using JobPortalAPI.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace JobPortalAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Candidate")]
public class CandidatesController : ControllerBase
{
    private readonly ICandidateService _candidateService;

    public CandidatesController(ICandidateService candidateService)
    {
        _candidateService = candidateService;
    }

    [HttpPost("profile")]
    public async Task<ActionResult<CandidateProfileDto>> CreateProfile([FromBody] CreateCandidateProfileDto createDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var result = await _candidateService.CreateProfileAsync(userId, createDto);
            return CreatedAtAction(nameof(GetProfile), result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("profile")]
    public async Task<ActionResult<CandidateProfileDto>> UpdateProfile([FromBody] UpdateCandidateProfileDto updateDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var result = await _candidateService.UpdateProfileAsync(userId, updateDto);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("profile")]
    public async Task<ActionResult<CandidateProfileDto>> GetProfile()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId == null)
        {
            return Unauthorized();
        }

        var result = await _candidateService.GetProfileByUserIdAsync(userId);
        if (result == null)
        {
            return NotFound(new { message = "Profile not found" });
        }

        return Ok(result);
    }

    [HttpPost("education")]
    public async Task<ActionResult<EducationDto>> AddEducation([FromBody] CreateEducationDto createDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var result = await _candidateService.AddEducationAsync(userId, createDto);
            return CreatedAtAction(nameof(GetProfile), result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("education/{id}")]
    public async Task<ActionResult> RemoveEducation(int id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId == null)
        {
            return Unauthorized();
        }

        var result = await _candidateService.RemoveEducationAsync(userId, id);
        if (!result)
        {
            return NotFound(new { message = "Education record not found" });
        }

        return NoContent();
    }

    [HttpPost("skills")]
    public async Task<ActionResult<SkillDto>> AddSkill([FromBody] CreateSkillDto createDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var result = await _candidateService.AddSkillAsync(userId, createDto);
            return CreatedAtAction(nameof(GetProfile), result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("skills/{id}")]
    public async Task<ActionResult> RemoveSkill(int id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId == null)
        {
            return Unauthorized();
        }

        var result = await _candidateService.RemoveSkillAsync(userId, id);
        if (!result)
        {
            return NotFound(new { message = "Skill not found" });
        }

        return NoContent();
    }
}
