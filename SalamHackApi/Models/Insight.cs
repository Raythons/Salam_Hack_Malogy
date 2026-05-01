using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;

namespace SalamHackApi.Models;

[Table("insights")]
public class Insight
{
    [Key]
    [Column("insight_id")]
    public Guid InsightId { get; set; } = Guid.NewGuid();

    [Column("user_id")]
    public Guid UserId { get; set; }

    [Column("type")]
    [MaxLength(50)]
    public string Type { get; set; } = null!;
    // weekly_report, warning, achievement, coaching_tip, milestone

    [Column("title")]
    [MaxLength(300)]
    public string Title { get; set; } = null!;

    [Column("summary_text")]
    public string? SummaryText { get; set; }

    [Column("ai_reasoning")]
    public string? AiReasoning { get; set; }

    [Column("related_patterns", TypeName = "jsonb")]
    public JsonDocument? RelatedPatterns { get; set; }

    [Column("action_plan", TypeName = "jsonb")]
    public JsonDocument? ActionPlan { get; set; }

    [Column("period_start")]
    public DateTime? PeriodStart { get; set; }

    [Column("period_end")]
    public DateTime? PeriodEnd { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User User { get; set; } = null!;
}
