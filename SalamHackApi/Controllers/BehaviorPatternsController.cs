using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using SalamHackApi.Data;
using SalamHackApi.DTOs;
using SalamHackApi.Models;

namespace SalamHackApi.Controllers;

[ApiController]
[Route("api/patterns")]
public class BehaviorPatternsController : ControllerBase
{
    private readonly AppDbContext _db;

    public BehaviorPatternsController(AppDbContext db) => _db = db;

    /// <summary>Get all behavior patterns for a user</summary>
    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetByUser(Guid userId, [FromQuery] string? status, [FromQuery] string? type)
    {
        var query = _db.BehaviorPatterns.Where(p => p.UserId == userId);
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(p => p.Status == status);
        if (!string.IsNullOrWhiteSpace(type)) query = query.Where(p => p.Type == type);

        var patterns = await query.OrderByDescending(p => p.CreatedAt).ToListAsync();
        return Ok(patterns);
    }

    /// <summary>Get a single behavior pattern</summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var p = await _db.BehaviorPatterns.FindAsync(id);
        return p == null ? NotFound() : Ok(p);
    }

    /// <summary>Create a behavior pattern</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] JsonElement body)
    {
        var userId = body.GetProperty("userId").GetGuid();
        var userExists = await _db.Users.AnyAsync(u => u.UserId == userId);
        if (!userExists) return BadRequest(new { message = "User not found." });

        var pattern = new BehaviorPattern
        {
            PatternId = Guid.NewGuid(),
            UserId = userId,
            Type = body.GetProperty("type").GetString()!,
            ConfidenceScore = body.TryGetProperty("confidenceScore", out var cs) ? cs.GetDouble() : null,
            IntensityScore = body.TryGetProperty("intensityScore", out var is_) ? is_.GetDouble() : null,
            Status = body.TryGetProperty("status", out var st) ? st.GetString() ?? "active" : "active",
            PeriodStart = body.TryGetProperty("periodStart", out var ps) ? ps.GetDateTime() : null,
            PeriodEnd = body.TryGetProperty("periodEnd", out var pe) ? pe.GetDateTime() : null,
            ExplanationData = body.TryGetProperty("explanationData", out var ed) ? JsonDocument.Parse(ed.GetRawText()) : null,
            CreatedAt = DateTime.UtcNow
        };

        _db.BehaviorPatterns.Add(pattern);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = pattern.PatternId }, pattern);
    }

    /// <summary>Update pattern status</summary>
    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] JsonElement body)
    {
        var p = await _db.BehaviorPatterns.FindAsync(id);
        if (p == null) return NotFound();
        p.Status = body.GetProperty("status").GetString()!;
        await _db.SaveChangesAsync();
        return Ok(p);
    }

    /// <summary>Delete a pattern</summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var p = await _db.BehaviorPatterns.FindAsync(id);
        if (p == null) return NotFound();
        _db.BehaviorPatterns.Remove(p);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
