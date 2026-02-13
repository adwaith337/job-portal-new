using System.ComponentModel.DataAnnotations;

namespace JobPortalAPI.Application.DTOs.Auth;

public class RegisterDto
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = null!;

    [Required]
    [MinLength(6)]
    public string Password { get; set; } = null!;

    [Required]
    public string Role { get; set; } = null!; // Candidate, Recruiter, Admin
}

public class LoginDto
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = null!;

    [Required]
    public string Password { get; set; } = null!;
}

public class AuthResponseDto
{
    public string Token { get; set; } = null!;
    public string RefreshToken { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string Role { get; set; } = null!;
    public DateTime Expiration { get; set; }
}

public class RefreshTokenDto
{
    [Required]
    public string Token { get; set; } = null!;

    [Required]
    public string RefreshToken { get; set; } = null!;
}
