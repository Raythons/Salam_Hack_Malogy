using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;

namespace SalamHackApi.Models;

[Table("behavior_patterns")]
public class BehaviorPattern
{
    [Key]
    [Column("pattern_id")]
    public Guid PatternId { get; set; } = Guid.NewGuid();

    [Column("user_id")]
    public Guid UserId { get; set; }

    [Column("type")]
    [MaxLength(100)]
    public string Type { get; set; } = null!;
    // late_night_spending, stress_spending, impulse_buying, small_leakage, payday_spike, weekend_overspend, goal_blocking_pattern

    [Column("confidence_score")]
    public double? ConfidenceScore { get; set; } // 0-1

    [Column("intensity_score")]
    public double? IntensityScore { get; set; } // 0-1

    [Column("status")]
    [MaxLength(30)]
    public string Status { get; set; } = "active"; // active, improving, resolved

    [Column("period_start")]
    public DateTime? PeriodStart { get; set; }

    [Column("period_end")]
    public DateTime? PeriodEnd { get; set; }

    [Column("explanation_data", TypeName = "jsonb")]
    public JsonDocument? ExplanationData { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User User { get; set; } = null!;
}
