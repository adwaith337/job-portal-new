using JobPortalAPI.Application.Interfaces;
using JobPortalAPI.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace JobPortalAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IUnitOfWork _unitOfWork;

    public AdminController(UserManager<ApplicationUser> userManager, IUnitOfWork unitOfWork)
    {
        _userManager = userManager;
        _unitOfWork = unitOfWork;
    }

    [HttpGet("users")]
    public async Task<ActionResult> GetAllUsers()
    {
        var users = _userManager.Users.Select(u => new
        {
            u.Id,
            u.Email,
            u.IsActive,
            u.CreatedDate
        }).ToList();

        var usersWithRoles = new List<object>();

        foreach (var user in users)
        {
            var appUser = await _userManager.FindByIdAsync(user.Id);
            var roles = await _userManager.GetRolesAsync(appUser!);
            
            usersWithRoles.Add(new
            {
                user.Id,
                user.Email,
                user.IsActive,
                user.CreatedDate,
                Roles = roles
            });
        }

        return Ok(usersWithRoles);
    }

    [HttpPut("users/{userId}/activate")]
    public async Task<ActionResult> ActivateUser(string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }

        user.IsActive = true;
        await _userManager.UpdateAsync(user);

        return Ok(new { message = "User activated successfully" });
    }

    [HttpPut("users/{userId}/deactivate")]
    public async Task<ActionResult> DeactivateUser(string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }

        user.IsActive = false;
        await _userManager.UpdateAsync(user);

        return Ok(new { message = "User deactivated successfully" });
    }

    [HttpDelete("users/{userId}")]
    public async Task<ActionResult> DeleteUser(string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }

        var result = await _userManager.DeleteAsync(user);
        if (!result.Succeeded)
        {
            return BadRequest(new { message = "Failed to delete user", errors = result.Errors });
        }

        return NoContent();
    }

    [HttpGet("analytics")]
    public ActionResult GetAnalytics()
    {
        var totalUsers = _userManager.Users.Count();
        var activeUsers = _userManager.Users.Count(u => u.IsActive);
        var inactiveUsers = totalUsers - activeUsers;

        return Ok(new
        {
            TotalUsers = totalUsers,
            ActiveUsers = activeUsers,
            InactiveUsers = inactiveUsers,
            UsersCreatedToday = _userManager.Users.Count(u => u.CreatedDate.Date == DateTime.UtcNow.Date)
        });
    }

    // Company Approval Endpoints
    [HttpGet("companies/pending")]
    public async Task<ActionResult> GetPendingCompanies()
    {
        var companies = await _unitOfWork.Repository<CompanyProfile>()
            .FindAsync(c => !c.IsApproved);

        var result = new List<object>();
        foreach (var company in companies)
        {
            var user = await _userManager.FindByIdAsync(company.UserId);
            result.Add(new
            {
                company.Id,
                company.CompanyName,
                company.Description,
                company.Industry,
                company.Website,
                company.LogoUrl,
                company.CreatedDate,
                RecruiterEmail = user?.Email,
                RecruiterName = user?.UserName
            });
        }

        return Ok(result);
    }

    [HttpGet("companies/all")]
    public async Task<ActionResult> GetAllCompanies()
    {
        var companies = await _unitOfWork.Repository<CompanyProfile>().GetAllAsync();

        var result = new List<object>();
        foreach (var company in companies)
        {
            var user = await _userManager.FindByIdAsync(company.UserId);
            result.Add(new
            {
                company.Id,
                company.CompanyName,
                company.Description,
                company.Industry,
                company.Website,
                company.LogoUrl,
                company.IsApproved,
                company.ApprovedDate,
                company.CreatedDate,
                RecruiterEmail = user?.Email,
                RecruiterName = user?.UserName
            });
        }

        return Ok(result);
    }

    [HttpPut("companies/{companyId}/approve")]
    public async Task<ActionResult> ApproveCompany(int companyId)
    {
        var company = await _unitOfWork.Repository<CompanyProfile>().GetByIdAsync(companyId);
        if (company == null)
        {
            return NotFound(new { message = "Company not found" });
        }

        if (company.IsApproved)
        {
            return BadRequest(new { message = "Company is already approved" });
        }

        var adminUserId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        company.IsApproved = true;
        company.ApprovedDate = DateTime.UtcNow;
        company.ApprovedByUserId = adminUserId;

        _unitOfWork.Repository<CompanyProfile>().Update(company);
        await _unitOfWork.SaveChangesAsync();

        return Ok(new 
        { 
            message = "Company approved successfully",
            companyName = company.CompanyName,
            approvedDate = company.ApprovedDate
        });
    }

    [HttpPut("companies/{companyId}/reject")]
    public async Task<ActionResult> RejectCompany(int companyId)
    {
        var company = await _unitOfWork.Repository<CompanyProfile>().GetByIdAsync(companyId);
        if (company == null)
        {
            return NotFound(new { message = "Company not found" });
        }

        // Optionally, you can delete the company profile or just keep it unapproved
        // For now, we'll just keep it unapproved
        company.IsApproved = false;
        company.ApprovedDate = null;
        company.ApprovedByUserId = null;

        _unitOfWork.Repository<CompanyProfile>().Update(company);
        await _unitOfWork.SaveChangesAsync();

        return Ok(new { message = "Company rejected" });
    }

    [HttpDelete("companies/{companyId}")]
    public async Task<ActionResult> DeleteCompany(int companyId)
    {
        var company = await _unitOfWork.Repository<CompanyProfile>().GetByIdAsync(companyId);
        if (company == null)
        {
            return NotFound(new { message = "Company not found" });
        }

        _unitOfWork.Repository<CompanyProfile>().Remove(company);
        await _unitOfWork.SaveChangesAsync();

        return Ok(new { message = "Company deleted successfully" });
    }
}
