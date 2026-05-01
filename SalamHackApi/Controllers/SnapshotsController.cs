using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using SalamHackApi.Data;
using SalamHackApi.DTOs;
using SalamHackApi.Models;

namespace SalamHackApi.Controllers;

[ApiController]
[Route("api/snapshots")]
public class SnapshotsController : ControllerBase
{
    private readonly AppDbContext _db;

    public SnapshotsController(AppDbContext db) => _db = db;

    /// <summary>Get all financial snapshots for a user</summary>
    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetByUser(Guid userId, [FromQuery] string? periodType)
    {
        var query = _db.FinancialSnapshots.Where(s => s.UserId == userId);
        if (!string.IsNullOrWhiteSpace(periodType)) query = query.Where(s => s.PeriodType == periodType);

        var snapshots = await query.OrderByDescending(s => s.PeriodStart).ToListAsync();
        return Ok(snapshots);
    }

    /// <summary>Get a single snapshot</summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var s = await _db.FinancialSnapshots.FindAsync(id);
        return s == null ? NotFound() : Ok(s);
    }

    /// <summary>Create a financial snapshot</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] JsonElement body)
    {
        var userId = body.GetProperty("userId").GetGuid();
        var userExists = await _db.Users.AnyAsync(u => u.UserId == userId);
        if (!userExists) return BadRequest(new { message = "User not found." });

        var snapshot = new FinancialSnapshot
        {
            SnapshotId = Guid.NewGuid(),
            UserId = userId,
            PeriodType = body.TryGetProperty("periodType", out var pt) ? pt.GetString() ?? "monthly" : "monthly",
            PeriodStart = body.GetProperty("periodStart").GetDateTime(),
            PeriodEnd = body.GetProperty("periodEnd").GetDateTime(),
            TotalSpent = body.GetProperty("totalSpent").GetDecimal(),
            TotalIncome = body.GetProperty("totalIncome").GetDecimal(),
            Savings = body.GetProperty("savings").GetDecimal(),
            CategoryBreakdown = body.TryGetProperty("categoryBreakdown", out var cb) ? JsonDocument.Parse(cb.GetRawText()) : null,
            HourlySpending = body.TryGetProperty("hourlySpending", out var hs) ? JsonDocument.Parse(hs.GetRawText()) : null,
            ComparisonLastPeriod = body.TryGetProperty("comparisonLastPeriod", out var clp) ? JsonDocument.Parse(clp.GetRawText()) : null,
            SpendingVelocity = body.TryGetProperty("spendingVelocity", out var sv) ? JsonDocument.Parse(sv.GetRawText()) : null,
            GoalProgress = body.TryGetProperty("goalProgress", out var gp) ? JsonDocument.Parse(gp.GetRawText()) : null,
            CreatedAt = DateTime.UtcNow
        };

        _db.FinancialSnapshots.Add(snapshot);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = snapshot.SnapshotId }, snapshot);
    }

    /// <summary>Delete a snapshot</summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var s = await _db.FinancialSnapshots.FindAsync(id);
        if (s == null) return NotFound();
        _db.FinancialSnapshots.Remove(s);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
