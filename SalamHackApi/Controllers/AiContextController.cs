using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using SalamHackApi.Data;
using SalamHackApi.Models;

namespace SalamHackApi.Controllers;

[ApiController]
[Route("api/ai-context")]
public class AiContextController : ControllerBase
{
    private readonly AppDbContext _db;

    public AiContextController(AppDbContext db) => _db = db;

    /// <summary>Get the latest AI context snapshot for a user</summary>
    [HttpGet("user/{userId}/latest")]
    public async Task<IActionResult> GetLatest(Guid userId)
    {
        var ctx = await _db.AiContextSnapshots
            .Where(c => c.UserId == userId)
            .OrderByDescending(c => c.CreatedAt)
            .FirstOrDefaultAsync();
        return ctx == null ? NotFound() : Ok(ctx);
    }

    /// <summary>Get all AI context snapshots for a user</summary>
    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetAll(Guid userId, [FromQuery] int limit = 10)
    {
        var ctxList = await _db.AiContextSnapshots
            .Where(c => c.UserId == userId)
            .OrderByDescending(c => c.CreatedAt)
            .Take(limit)
            .ToListAsync();
        return Ok(ctxList);
    }

    /// <summary>Create an AI context snapshot</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] JsonElement body)
    {
        var userId = body.GetProperty("userId").GetGuid();
        var userExists = await _db.Users.AnyAsync(u => u.UserId == userId);
        if (!userExists) return BadRequest(new { message = "User not found." });

        var ctx = new AiContextSnapshot
        {
            ContextId = Guid.NewGuid(),
            UserId = userId,
            PeriodStart = body.TryGetProperty("periodStart", out var ps) ? ps.GetDateTime() : null,
            PeriodEnd = body.TryGetProperty("periodEnd", out var pe) ? pe.GetDateTime() : null,
            SummaryText = body.TryGetProperty("summaryText", out var st) ? st.GetString() : null,
            KeyPatterns = body.TryGetProperty("keyPatterns", out var kp) ? JsonDocument.Parse(kp.GetRawText()) : null,
            FinancialSummary = body.TryGetProperty("financialSummary", out var fs) ? JsonDocument.Parse(fs.GetRawText()) : null,
            EmotionalSummary = body.TryGetProperty("emotionalSummary", out var es) ? JsonDocument.Parse(es.GetRawText()) : null,
            CreatedAt = DateTime.UtcNow
        };

        _db.AiContextSnapshots.Add(ctx);
        await _db.SaveChangesAsync();
        return Ok(ctx);
    }
}
