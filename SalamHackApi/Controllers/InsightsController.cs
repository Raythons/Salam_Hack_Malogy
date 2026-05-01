using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using SalamHackApi.Data;
using SalamHackApi.Models;

namespace SalamHackApi.Controllers;

[ApiController]
[Route("api/insights")]
public class InsightsController : ControllerBase
{
    private readonly AppDbContext _db;

    public InsightsController(AppDbContext db) => _db = db;

    /// <summary>Get all insights for a user</summary>
    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetByUser(Guid userId, [FromQuery] string? type, [FromQuery] int limit = 50)
    {
        var query = _db.Insights.Where(i => i.UserId == userId);
        if (!string.IsNullOrWhiteSpace(type)) query = query.Where(i => i.Type == type);

        var insights = await query.OrderByDescending(i => i.CreatedAt).Take(limit).ToListAsync();
        return Ok(insights);
    }

    /// <summary>Get a single insight</summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var i = await _db.Insights.FindAsync(id);
        return i == null ? NotFound() : Ok(i);
    }

    /// <summary>Create an insight</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] JsonElement body)
    {
        var userId = body.GetProperty("userId").GetGuid();
        var userExists = await _db.Users.AnyAsync(u => u.UserId == userId);
        if (!userExists) return BadRequest(new { message = "User not found." });

        var insight = new Insight
        {
            InsightId = Guid.NewGuid(),
            UserId = userId,
            Type = body.GetProperty("type").GetString()!,
            Title = body.GetProperty("title").GetString()!,
            SummaryText = body.TryGetProperty("summaryText", out var st) ? st.GetString() : null,
            AiReasoning = body.TryGetProperty("aiReasoning", out var ar) ? ar.GetString() : null,
            RelatedPatterns = body.TryGetProperty("relatedPatterns", out var rp) ? JsonDocument.Parse(rp.GetRawText()) : null,
            ActionPlan = body.TryGetProperty("actionPlan", out var ap) ? JsonDocument.Parse(ap.GetRawText()) : null,
            PeriodStart = body.TryGetProperty("periodStart", out var ps) ? ps.GetDateTime() : null,
            PeriodEnd = body.TryGetProperty("periodEnd", out var pe) ? pe.GetDateTime() : null,
            CreatedAt = DateTime.UtcNow
        };

        _db.Insights.Add(insight);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = insight.InsightId }, insight);
    }

    /// <summary>Delete an insight</summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var i = await _db.Insights.FindAsync(id);
        if (i == null) return NotFound();
        _db.Insights.Remove(i);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
