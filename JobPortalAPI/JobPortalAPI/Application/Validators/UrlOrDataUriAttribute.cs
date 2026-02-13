using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace JobPortalAPI.Application.Validators;

/// <summary>
/// Validates that a string is either a valid URL or a valid Data URI (base64 encoded image)
/// </summary>
public class UrlOrDataUriAttribute : ValidationAttribute
{
    private const string DataUriPattern = @"^data:image\/(png|jpg|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/]+=*$";
    
    protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
    {
        // Null or empty is valid (use [Required] if you want to make it mandatory)
        if (value == null || string.IsNullOrWhiteSpace(value.ToString()))
        {
            return ValidationResult.Success;
        }

        string? stringValue = value.ToString();
        
        if (string.IsNullOrEmpty(stringValue))
        {
            return ValidationResult.Success;
        }

        // Check if it's a Data URI
        if (stringValue.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase))
        {
            if (Regex.IsMatch(stringValue, DataUriPattern, RegexOptions.IgnoreCase))
            {
                return ValidationResult.Success;
            }
            return new ValidationResult("Invalid Data URI format. Must be a valid base64 encoded image.");
        }

        // Check if it's a valid URL
        if (Uri.TryCreate(stringValue, UriKind.Absolute, out Uri? uriResult))
        {
            if (uriResult.Scheme == Uri.UriSchemeHttp || uriResult.Scheme == Uri.UriSchemeHttps)
            {
                return ValidationResult.Success;
            }
        }

        return new ValidationResult("Must be a valid URL or Data URI (base64 encoded image).");
    }
}
