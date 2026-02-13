using JobPortalAPI.Application.DTOs.Company;
using JobPortalAPI.Application.Interfaces;
using JobPortalAPI.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace JobPortalAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Recruiter")]
public class CompaniesController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;

    public CompaniesController(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    [HttpPost("profile")]
    public async Task<ActionResult<CompanyProfileDto>> CreateProfile([FromBody] CreateCompanyProfileDto createDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var existingProfile = await _unitOfWork.Repository<CompanyProfile>()
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (existingProfile != null)
            {
                return BadRequest(new { message = "Profile already exists for this user" });
            }

            var profile = new CompanyProfile
            {
                UserId = userId,
                CompanyName = createDto.CompanyName,
                Description = createDto.Description,
                Website = createDto.Website,
                Industry = createDto.Industry,
                LogoUrl = createDto.LogoUrl
            };

            await _unitOfWork.Repository<CompanyProfile>().AddAsync(profile);
            await _unitOfWork.SaveChangesAsync();

            return CreatedAtAction(nameof(GetProfile), MapToDto(profile));
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("profile")]
    public async Task<ActionResult<CompanyProfileDto>> UpdateProfile([FromBody] UpdateCompanyProfileDto updateDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var profile = await _unitOfWork.Repository<CompanyProfile>()
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (profile == null)
            {
                return NotFound(new { message = "Profile not found" });
            }

            profile.CompanyName = updateDto.CompanyName;
            profile.Description = updateDto.Description;
            profile.Website = updateDto.Website;
            profile.Industry = updateDto.Industry;
            profile.LogoUrl = updateDto.LogoUrl;
            profile.UpdatedDate = DateTime.UtcNow;

            _unitOfWork.Repository<CompanyProfile>().Update(profile);
            await _unitOfWork.SaveChangesAsync();

            return Ok(MapToDto(profile));
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("profile")]
    public async Task<ActionResult<CompanyProfileDto>> GetProfile()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId == null)
        {
            return Unauthorized();
        }

        var profile = await _unitOfWork.Repository<CompanyProfile>()
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (profile == null)
        {
            return NotFound(new { message = "Profile not found" });
        }

        return Ok(MapToDto(profile));
    }

    private static CompanyProfileDto MapToDto(CompanyProfile profile)
    {
        return new CompanyProfileDto
        {
            Id = profile.Id,
            UserId = profile.UserId,
            CompanyName = profile.CompanyName,
            Description = profile.Description,
            Website = profile.Website,
            Industry = profile.Industry,
            LogoUrl = profile.LogoUrl,
            IsApproved = profile.IsApproved,
            ApprovedDate = profile.ApprovedDate,
            CreatedDate = profile.CreatedDate
        };
    }
}
