using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using SalamHackApi.Data;
using SalamHackApi.Models;

namespace SalamHackApi.Services;

/// <summary>
/// Scans a user's transactions and writes BehaviorPattern records.
/// Rule-based engine — no ML needed.
/// </summary>
public class PatternDetectionService
{
    private readonly AppDbContext _db;
    private readonly ILogger<PatternDetectionService> _logger;

    public PatternDetectionService(AppDbContext db, ILogger<PatternDetectionService> logger)
    {
        _db = db;
        _logger = logger;
    }

    /// <summary>
    /// Run detection for the last N days. Returns list of newly upserted patterns.
    /// </summary>
    public async Task<List<BehaviorPattern>> DetectAsync(Guid userId, int lookbackDays = 30)
    {
        var since = DateTime.UtcNow.AddDays(-lookbackDays);
        var txs = await _db.Transactions
            .Include(t => t.Category)
            .Where(t => t.UserId == userId && t.TransactionTime >= since && t.Amount < 0)
            .OrderBy(t => t.TransactionTime)
            .ToListAsync();

        if (!txs.Any()) return [];

        var results = new List<BehaviorPattern>();

        results.AddIfNotNull(await DetectLateNightAsync(userId, txs, since));
        results.AddIfNotNull(await DetectImpulseBuyingAsync(userId, txs, since));
        results.AddIfNotNull(await DetectMoodSpendingAsync(userId, txs, since, "stress", "stress_spending"));
        results.AddIfNotNull(await DetectMoodSpendingAsync(userId, txs, since, "reward", "reward_spending"));
        results.AddIfNotNull(await DetectPositiveSavingsAsync(userId, since));

        _logger.LogInformation("Pattern detection complete for {UserId}: {Count} patterns", userId, results.Count);
        return results;
    }

    // ── Rules ─────────────────────────────────────────────────────────────────

    private async Task<BehaviorPattern?> DetectLateNightAsync(Guid userId, List<Transaction> txs, DateTime since)
    {
        var lateNight = txs.Where(t => t.TransactionTime.Hour >= 22 || t.TransactionTime.Hour < 2).ToList();
        if (lateNight.Count < 3) return null;

        var confidence = Math.Min(lateNight.Count / 10.0, 1.0);
        var totalAmount = lateNight.Sum(t => Math.Abs(t.Amount));

        return await UpsertPatternAsync(userId, "late_night_spending", since, confidence, confidence * 0.9,
            new
            {
                trigger_rule = $"تم اكتشاف {lateNight.Count} عمليات شراء بعد الساعة 10 مساءً",
                evidence = new { transaction_count = lateNight.Count, total_amount = totalAmount, avg_amount = totalAmount / lateNight.Count },
                moods = lateNight.Where(t => t.UserMoodTag != null).Select(t => t.UserMoodTag).Distinct().ToList(),
                impact = new { monthly_cost_estimate = totalAmount }
            });
    }

    private async Task<BehaviorPattern?> DetectImpulseBuyingAsync(Guid userId, List<Transaction> txs, DateTime since)
    {
        // Impulse = mood tag "impulse" OR amount < 50 with no category
        var impulse = txs.Where(t => t.UserMoodTag == "impulse"
                                  || (t.CategoryId == null && Math.Abs(t.Amount) < 200)).ToList();
        if (impulse.Count < 4) return null;

        var confidence = Math.Min(impulse.Count / 12.0, 1.0);
        var totalAmount = impulse.Sum(t => Math.Abs(t.Amount));

        return await UpsertPatternAsync(userId, "impulse_buying", since, confidence, confidence * 0.85,
            new
            {
                trigger_rule = $"{impulse.Count} عمليات شراء اندفاعية بإجمالي {totalAmount:F0} ر.س",
                evidence = new { transaction_count = impulse.Count, total_amount = totalAmount, avg_amount = totalAmount / impulse.Count },
                moods = new[] { "impulse" },
                impact = new { monthly_cost_estimate = totalAmount, goal_delay_days = (int)(totalAmount / 100) }
            });
    }

    private async Task<BehaviorPattern?> DetectMoodSpendingAsync(
        Guid userId, List<Transaction> txs, DateTime since, string mood, string patternType)
    {
        var moodTxs = txs.Where(t => t.UserMoodTag == mood).ToList();
        if (moodTxs.Count < 2) return null;

        var confidence = Math.Min(moodTxs.Count / 8.0, 1.0);
        var totalAmount = moodTxs.Sum(t => Math.Abs(t.Amount));

        return await UpsertPatternAsync(userId, patternType, since, confidence, confidence,
            new
            {
                trigger_rule = $"مشتريات مرتبطة بحالة \"{mood}\": {moodTxs.Count} مرة",
                evidence = new { transaction_count = moodTxs.Count, total_amount = totalAmount, avg_amount = totalAmount / moodTxs.Count },
                moods = new[] { mood },
                impact = new { monthly_cost_estimate = totalAmount }
            });
    }

    private async Task<BehaviorPattern?> DetectPositiveSavingsAsync(Guid userId, DateTime since)
    {
        // Positive pattern: user has income transactions + net savings > 0
        var incomeTxs = await _db.Transactions
            .Where(t => t.UserId == userId && t.TransactionTime >= since && t.Amount > 0)
            .ToListAsync();

        if (incomeTxs.Count == 0) return null;

        var totalIncome = incomeTxs.Sum(t => t.Amount);
        var totalSpent  = await _db.Transactions
            .Where(t => t.UserId == userId && t.TransactionTime >= since && t.Amount < 0)
            .SumAsync(t => Math.Abs(t.Amount));

        var savings = totalIncome - totalSpent;
        if (savings <= 0) return null;

        var savingsRate = (double)(savings / totalIncome);
        return await UpsertPatternAsync(userId, "positive_savings", since, savingsRate, savingsRate,
            new
            {
                trigger_rule = $"معدل توفير {Math.Round(savingsRate * 100, 1)}% هذا الشهر",
                evidence = new { transaction_count = incomeTxs.Count, total_amount = savings, avg_amount = savings },
                moods = new[] { "necessity" },
                impact = new { monthly_cost_estimate = 0 }
            });
    }

    // ── Shared upsert helper ──────────────────────────────────────────────────

    private async Task<BehaviorPattern> UpsertPatternAsync(
        Guid userId, string type, DateTime since,
        double confidence, double intensity, object explanationData)
    {
        var periodStart = since;
        var periodEnd   = DateTime.UtcNow;

        var existing = await _db.BehaviorPatterns
            .FirstOrDefaultAsync(p => p.UserId == userId && p.Type == type && p.PeriodStart >= since.AddDays(-5));

        var doc = JsonDocument.Parse(JsonSerializer.Serialize(explanationData));

        if (existing != null)
        {
            existing.ConfidenceScore = confidence;
            existing.IntensityScore  = intensity;
            existing.ExplanationData = doc;
            existing.PeriodEnd       = periodEnd;
        }
        else
        {
            existing = new BehaviorPattern
            {
                PatternId       = Guid.NewGuid(),
                UserId          = userId,
                Type            = type,
                ConfidenceScore = confidence,
                IntensityScore  = intensity,
                Status          = "active",
                PeriodStart     = periodStart,
                PeriodEnd       = periodEnd,
                ExplanationData = doc,
                CreatedAt       = DateTime.UtcNow,
            };
            _db.BehaviorPatterns.Add(existing);
        }

        await _db.SaveChangesAsync();
        return existing;
    }
}

// Extension helper
internal static class ListExtensions
{
    public static void AddIfNotNull<T>(this List<T> list, T? item) where T : class
    {
        if (item != null) list.Add(item);
    }
}
