using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SalamHackApi.Data;
using SalamHackApi.DTOs;
using SalamHackApi.Models;

namespace SalamHackApi.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;

    public AuthController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>Register a new user</summary>
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register([FromBody] RegisterRequest request)
    {
        var existingUser = await _db.Users.FirstOrDefaultAsync(u => u.Email == request.Email.ToLower());
        if (existingUser != null)
        {
            return Ok(new AuthResponse
            {
                Success = true,
                Message = "User already exists. Logging in...",
                User = MapUserDto(existingUser)
            });
        }


        var user = new User
        {
            UserId = Guid.NewGuid(),
            FirstName = request.FirstName,
            LastName = request.LastName,
            Email = request.Email.ToLower(),
            PasswordHash = request.Password, // Store plain text for demo

            PreferredCurrency = request.PreferredCurrency ?? "USD",
            Timezone = request.Timezone,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        return Ok(new AuthResponse
        {
            Success = true,
            Message = "Registration successful.",
            User = MapUserDto(user)
        });
    }

    /// <summary>Login — returns user on success</summary>
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest request)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Email == request.Email.ToLower());

        if (user == null || user.PasswordHash != request.Password)
        {
            return Unauthorized(new AuthResponse
            {
                Success = false,
                Message = "Invalid email or password."
            });
        }

        return Ok(new AuthResponse
        {
            Success = true,
            Message = "Login successful.",
            User = MapUserDto(user)
        });
    }

    private static UserDto MapUserDto(User user) => new()
    {
        UserId = user.UserId,
        FirstName = user.FirstName,
        LastName = user.LastName,
        Email = user.Email,
        PreferredCurrency = user.PreferredCurrency,
        Timezone = user.Timezone,
        CreatedAt = user.CreatedAt
    };
}
