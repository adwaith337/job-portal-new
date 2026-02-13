using JobPortalAPI.Application.DTOs.Application;
using JobPortalAPI.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace JobPortalAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class ApplicationsController : ControllerBase
{
    private readonly IJobApplicationService _applicationService;

    public ApplicationsController(IJobApplicationService applicationService)
    {
        _applicationService = applicationService;
    }

    [HttpPost]
    [Authorize(Roles = "Candidate")]
    public async Task<ActionResult<JobApplicationDto>> ApplyForJob([FromBody] CreateJobApplicationDto createDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var result = await _applicationService.ApplyForJobAsync(userId, createDto);
            return CreatedAtAction(nameof(GetApplicationById), new { id = result.Id }, result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<JobApplicationDto>> GetApplicationById(int id)
    {
        var result = await _applicationService.GetApplicationByIdAsync(id);
        if (result == null)
        {
            return NotFound(new { message = "Application not found" });
        }

        return Ok(result);
    }

    [HttpGet("my-applications")]
    [Authorize(Roles = "Candidate")]
    public async Task<ActionResult<IEnumerable<JobApplicationDto>>> GetMyApplications()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId == null)
        {
            return Unauthorized();
        }

        var result = await _applicationService.GetCandidateApplicationsAsync(userId);
        return Ok(result);
    }

    [HttpGet("job/{jobId}")]
    [Authorize(Roles = "Recruiter")]
    public async Task<ActionResult<IEnumerable<JobApplicationDto>>> GetJobApplications(int jobId)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var result = await _applicationService.GetJobApplicationsAsync(jobId, userId);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{id}/status")]
    [Authorize(Roles = "Recruiter")]
    public async Task<ActionResult<JobApplicationDto>> UpdateApplicationStatus(
        int id,
        [FromBody] UpdateJobApplicationStatusDto updateDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var result = await _applicationService.UpdateApplicationStatusAsync(id, userId, updateDto);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
