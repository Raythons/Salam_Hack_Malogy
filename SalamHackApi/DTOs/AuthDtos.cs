using System.ComponentModel.DataAnnotations;

namespace SalamHackApi.DTOs;

public class RegisterRequest
{
    [Required]
    [MaxLength(100)]
    public string FirstName { get; set; } = null!;

    [MaxLength(100)]
    public string? LastName { get; set; }

    [Required]
    [MaxLength(255)]
    public string Email { get; set; } = null!;

    [Required]
    public string Password { get; set; } = null!;

    [MaxLength(10)]
    public string? PreferredCurrency { get; set; } = "USD";

    [MaxLength(100)]
    public string? Timezone { get; set; }
}

public class LoginRequest
{
    [Required]
    public string Email { get; set; } = null!;

    [Required]
    public string Password { get; set; } = null!;
}

public class AuthResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = null!;
    public UserDto? User { get; set; }
}

public class UserDto
{
    public Guid UserId { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string Email { get; set; } = null!;
    public string? PreferredCurrency { get; set; }
    public string? Timezone { get; set; }
    public DateTime CreatedAt { get; set; }
}
