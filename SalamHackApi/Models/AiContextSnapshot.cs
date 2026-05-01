using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;

namespace SalamHackApi.Models;

[Table("ai_context_snapshots")]
public class AiContextSnapshot
{
    [Key]
    [Column("context_id")]
    public Guid ContextId { get; set; } = Guid.NewGuid();

    [Column("user_id")]
    public Guid UserId { get; set; }

    [Column("period_start")]
    public DateTime? PeriodStart { get; set; }

    [Column("period_end")]
    public DateTime? PeriodEnd { get; set; }

    [Column("summary_text")]
    public string? SummaryText { get; set; }

    [Column("key_patterns", TypeName = "jsonb")]
    public JsonDocument? KeyPatterns { get; set; }

    [Column("financial_summary", TypeName = "jsonb")]
    public JsonDocument? FinancialSummary { get; set; }

    [Column("emotional_summary", TypeName = "jsonb")]
    public JsonDocument? EmotionalSummary { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User User { get; set; } = null!;
}
