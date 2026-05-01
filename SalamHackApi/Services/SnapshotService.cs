using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using SalamHackApi.Data;
using SalamHackApi.Models;

namespace SalamHackApi.Services;

/// <summary>
/// Automatically computes a monthly FinancialSnapshot from raw transactions.
/// </summary>
public class SnapshotService
{
    private readonly AppDbContext _db;
    private readonly ILogger<SnapshotService> _logger;

    public SnapshotService(AppDbContext db, ILogger<SnapshotService> logger)
    {
        _db = db;
        _logger = logger;
    }

    /// <summary>
    /// Computes (or refreshes) a monthly snapshot for the given user and month.
    /// Returns the upserted snapshot.
    /// </summary>
    public async Task<FinancialSnapshot> ComputeMonthlyAsync(Guid userId, int year, int month)
    {
        var periodStart = new DateTime(year, month, 1, 0, 0, 0, DateTimeKind.Utc);
        var periodEnd   = periodStart.AddMonths(1).AddTicks(-1);

        // Fetch transactions for this period
        var txs = await _db.Transactions
            .Include(t => t.Category)
            .Where(t => t.UserId == userId
                     && t.TransactionTime >= periodStart
                     && t.TransactionTime <= periodEnd)
            .ToListAsync();

        // ── Totals ───────────────────────────────────────────────────────
        // We use Category.Type because amounts might be stored as positive in the DB
        var totalIncome = txs
            .Where(t => t.Category?.Type?.ToLower() == "income")
            .Sum(t => Math.Abs(t.Amount));

        var totalSpent = txs
            .Where(t => t.Category?.Type?.ToLower() == "expense")
            .Sum(t => Math.Abs(t.Amount));

        var savings = totalIncome - totalSpent;

        // ── Category breakdown ────────────────────────────────────────────
        var categoryBreakdown = txs
            .Where(t => t.Category?.Type?.ToLower() == "expense" && t.Category != null)
            .GroupBy(t => t.Category!.Name)
            .Select(g => new
            {
                name       = g.Key,
                amount     = g.Sum(t => Math.Abs(t.Amount)),
                percentage = totalSpent > 0
                    ? Math.Round((double)g.Sum(t => Math.Abs(t.Amount)) / (double)totalSpent * 100, 1)
                    : 0.0
            })
            .OrderByDescending(x => x.amount)
            .ToDictionary(
                x => x.name,
                x => (object)new { amount = x.amount, percentage_of_total_spent = x.percentage }
            );

        // ── Weekly spending velocity ──────────────────────────────────────
        var spendingVelocity = new Dictionary<string, decimal>
        {
            ["week1"] = WeekTotal(txs, periodStart, 1),
            ["week2"] = WeekTotal(txs, periodStart, 2),
            ["week3"] = WeekTotal(txs, periodStart, 3),
            ["week4"] = WeekTotal(txs, periodStart, 4),
        };

        // ── Comparison vs previous period ─────────────────────────────────
        var prevStart = periodStart.AddMonths(-1);
        var prevEnd   = periodStart.AddTicks(-1);
        var prevTxs   = await _db.Transactions
            .Where(t => t.UserId == userId
                     && t.TransactionTime >= prevStart
                     && t.TransactionTime <= prevEnd)
            .ToListAsync();

        var prevIncome = prevTxs
            .Where(t => t.Category?.Type?.ToLower() == "income")
            .Sum(t => Math.Abs(t.Amount));

        var prevSpent = prevTxs
            .Where(t => t.Category?.Type?.ToLower() == "expense")
            .Sum(t => Math.Abs(t.Amount));

        var prevSav = prevIncome - prevSpent;

        var comparison = new Dictionary<string, double>
        {
            ["total_spent_change_pct"] = ChangePct(prevSpent, totalSpent),
            ["income_change_pct"]      = ChangePct(prevIncome, totalIncome),
            ["savings_change_pct"]     = ChangePct(prevSav, savings),
        };

        // ── Upsert snapshot ───────────────────────────────────────────────
        var existing = await _db.FinancialSnapshots
            .FirstOrDefaultAsync(s => s.UserId == userId
                                   && s.PeriodType == "monthly"
                                   && s.PeriodStart == periodStart);

        var json = (object src) => JsonDocument.Parse(JsonSerializer.Serialize(src));

        if (existing == null)
        {
            existing = new FinancialSnapshot
            {
                SnapshotId = Guid.NewGuid(),
                UserId     = userId,
                PeriodType = "monthly",
                PeriodStart = periodStart,
                PeriodEnd   = periodEnd,
                CreatedAt   = DateTime.UtcNow,
            };
            _db.FinancialSnapshots.Add(existing);
        }

        existing.TotalIncome         = totalIncome;
        existing.TotalSpent          = totalSpent;
        existing.Savings             = savings;
        existing.CategoryBreakdown   = json(categoryBreakdown);
        existing.SpendingVelocity    = json(spendingVelocity);
        existing.ComparisonLastPeriod = json(comparison);

        await _db.SaveChangesAsync();
        _logger.LogInformation("Snapshot computed for user {UserId} {Year}-{Month}", userId, year, month);
        return existing;
    }

    // ── Helpers ───────────────────────────────────────────────────────────

    private static decimal WeekTotal(List<Transaction> txs, DateTime monthStart, int week)
    {
        var start = monthStart.AddDays((week - 1) * 7);
        var end   = week == 4 ? monthStart.AddMonths(1) : start.AddDays(7);
        return txs
            .Where(t => t.Category?.Type?.ToLower() == "expense" && t.TransactionTime >= start && t.TransactionTime < end)
            .Sum(t => Math.Abs(t.Amount));
    }

    private static double ChangePct(decimal previous, decimal current)
    {
        if (previous == 0) return current > 0 ? 100 : 0;
        return Math.Round((double)((current - previous) / previous) * 100, 1);
    }
}
