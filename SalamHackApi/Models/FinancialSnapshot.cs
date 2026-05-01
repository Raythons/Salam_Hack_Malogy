using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;

namespace SalamHackApi.Models;

[Table("financial_snapshots")]
public class FinancialSnapshot
{
    [Key]
    [Column("snapshot_id")]
    public Guid SnapshotId { get; set; } = Guid.NewGuid();

    [Column("user_id")]
    public Guid UserId { get; set; }

    [Column("period_type")]
    [MaxLength(20)]
    public string PeriodType { get; set; } = "monthly"; // weekly, monthly, yearly

    [Column("period_start")]
    public DateTime PeriodStart { get; set; }

    [Column("period_end")]
    public DateTime PeriodEnd { get; set; }

    [Column("total_spent", TypeName = "numeric(12,2)")]
    public decimal TotalSpent { get; set; }

    [Column("total_income", TypeName = "numeric(12,2)")]
    public decimal TotalIncome { get; set; }

    [Column("savings", TypeName = "numeric(12,2)")]
    public decimal Savings { get; set; }

    // JSONB columns
    [Column("category_breakdown", TypeName = "jsonb")]
    public JsonDocument? CategoryBreakdown { get; set; }

    [Column("hourly_spending", TypeName = "jsonb")]
    public JsonDocument? HourlySpending { get; set; }

    [Column("comparison_last_period", TypeName = "jsonb")]
    public JsonDocument? ComparisonLastPeriod { get; set; }

    [Column("spending_velocity", TypeName = "jsonb")]
    public JsonDocument? SpendingVelocity { get; set; }

    [Column("goal_progress", TypeName = "jsonb")]
    public JsonDocument? GoalProgress { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User User { get; set; } = null!;
}
