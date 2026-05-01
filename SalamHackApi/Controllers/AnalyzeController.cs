using Microsoft.AspNetCore.Mvc;
using SalamHackApi.Services;

namespace SalamHackApi.Controllers;

/// <summary>
/// Triggers on-demand AI analysis: snapshot recalculation + pattern detection.
/// Call this after a user adds transactions to refresh their dashboard data.
/// </summary>
[ApiController]
[Route("api/analyze")]
public class AnalyzeController : ControllerBase
{
    private readonly SnapshotService _snapshots;
    private readonly PatternDetectionService _patterns;

    public AnalyzeController(SnapshotService snapshots, PatternDetectionService patterns)
    {
        _snapshots = snapshots;
        _patterns  = patterns;
    }

    /// <summary>
    /// Recompute the current month's snapshot + detect behavior patterns for a user.
    /// Returns a summary of what was computed.
    /// </summary>
    [HttpPost("user/{userId}")]
    public async Task<IActionResult> AnalyzeUser(Guid userId)
    {
        var now = DateTime.UtcNow;

        // Compute snapshot for current month
        var snapshot = await _snapshots.ComputeMonthlyAsync(userId, now.Year, now.Month);

        // Detect patterns over last 30 days
        var patterns = await _patterns.DetectAsync(userId, lookbackDays: 30);

        return Ok(new
        {
            snapshotId      = snapshot.SnapshotId,
            totalIncome     = snapshot.TotalIncome,
            totalSpent      = snapshot.TotalSpent,
            savings         = snapshot.Savings,
            patternsFound   = patterns.Count,
            patternTypes    = patterns.Select(p => p.Type).ToList(),
            computedAt      = now
        });
    }

    /// <summary>
    /// Recompute snapshot for a specific year/month (for historical backfill).
    /// </summary>
    [HttpPost("user/{userId}/month/{year}/{month}")]
    public async Task<IActionResult> AnalyzeMonth(Guid userId, int year, int month)
    {
        if (month < 1 || month > 12) return BadRequest(new { message = "Month must be 1–12" });

        var snapshot = await _snapshots.ComputeMonthlyAsync(userId, year, month);

        return Ok(new
        {
            snapshotId  = snapshot.SnapshotId,
            totalIncome = snapshot.TotalIncome,
            totalSpent  = snapshot.TotalSpent,
            savings     = snapshot.Savings,
            period      = $"{year}-{month:D2}"
        });
    }
}
