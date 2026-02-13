using JobPortalAPI.Application.DTOs.Job;
using JobPortalAPI.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace JobPortalAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class JobsController : ControllerBase
{
    private readonly IJobService _jobService;

    public JobsController(IJobService jobService)
    {
        _jobService = jobService;
    }

    [HttpPost]
    [Authorize(Roles = "Recruiter")]
    public async Task<ActionResult<JobDto>> CreateJob([FromBody] CreateJobDto createJobDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var result = await _jobService.CreateJobAsync(userId, createJobDto);
            return CreatedAtAction(nameof(GetJobById), new { id = result.Id }, result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Recruiter")]
    public async Task<ActionResult<JobDto>> UpdateJob(int id, [FromBody] UpdateJobDto updateJobDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var result = await _jobService.UpdateJobAsync(id, userId, updateJobDto);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Recruiter")]
    public async Task<ActionResult> DeleteJob(int id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId == null)
        {
            return Unauthorized();
        }

        var result = await _jobService.DeleteJobAsync(id, userId);
        if (!result)
        {
            return NotFound(new { message = "Job not found or access denied" });
        }

        return NoContent();
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult<JobDto>> GetJobById(int id)
    {
        var result = await _jobService.GetJobByIdAsync(id);
        if (result == null)
        {
            return NotFound(new { message = "Job not found" });
        }

        return Ok(result);
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<JobDto>>> GetAllJobs()
    {
        var result = await _jobService.GetAllJobsAsync();
        return Ok(result);
    }

    [HttpGet("my-jobs")]
    [Authorize(Roles = "Recruiter")]
    public async Task<ActionResult<IEnumerable<JobDto>>> GetMyJobs()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId == null)
        {
            return Unauthorized();
        }

        var result = await _jobService.GetJobsByRecruiterAsync(userId);
        return Ok(result);
    }

    [HttpGet("search")]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<JobDto>>> SearchJobs([FromQuery] JobFilterDto filterDto)
    {
        var result = await _jobService.GetFilteredJobsAsync(filterDto);
        return Ok(result);
    }

    [HttpGet("eligible")]
    [Authorize(Roles = "Candidate")]
    public async Task<ActionResult<IEnumerable<JobDto>>> GetEligibleJobs()
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var candidateProfile = User.FindFirst("CandidateProfileId");
            
            var result = await _jobService.GetEligibleJobsForCandidateAsync(
                int.Parse(candidateProfile?.Value ?? "0"));
            
            return Ok(result);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
