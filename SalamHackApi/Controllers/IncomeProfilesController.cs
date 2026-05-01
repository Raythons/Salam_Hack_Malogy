using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SalamHackApi.Data;
using SalamHackApi.DTOs;
using SalamHackApi.Models;

namespace SalamHackApi.Controllers;

[ApiController]
[Route("api/income-profiles")]
public class IncomeProfilesController : ControllerBase
{
    private readonly AppDbContext _db;

    public IncomeProfilesController(AppDbContext db) => _db = db;

    /// <summary>Get income profiles for a user</summary>
    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetByUser(Guid userId)
    {
        var profiles = await _db.IncomeProfiles
            .Where(p => p.UserId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();
        return Ok(profiles);
    }

    /// <summary>Create an income profile</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateIncomeProfileRequest req)
    {
        var userExists = await _db.Users.AnyAsync(u => u.UserId == req.UserId);
        if (!userExists) return BadRequest(new { message = "User not found." });

        var profile = new IncomeProfile
        {
            IncomeProfileId = Guid.NewGuid(),
            UserId = req.UserId,
            DefaultAmount = req.DefaultAmount,
            Frequency = req.Frequency,
            PaydayDay = req.PaydayDay,
            SourceName = req.SourceName,
            IsActive = req.IsActive,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _db.IncomeProfiles.Add(profile);
        await _db.SaveChangesAsync();
        return Ok(profile);
    }

    /// <summary>Toggle active state</summary>
    [HttpPatch("{id}/toggle-active")]
    public async Task<IActionResult> ToggleActive(Guid id)
    {
        var profile = await _db.IncomeProfiles.FindAsync(id);
        if (profile == null) return NotFound();
        profile.IsActive = !profile.IsActive;
        profile.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(profile);
    }

    /// <summary>Delete an income profile</summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var profile = await _db.IncomeProfiles.FindAsync(id);
        if (profile == null) return NotFound();
        _db.IncomeProfiles.Remove(profile);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
