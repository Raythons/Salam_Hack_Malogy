using System.ComponentModel.DataAnnotations;

namespace SalamHackApi.DTOs;

public class CreateChatMessageRequest
{
    [Required]
    public Guid UserId { get; set; }

    [Required]
    [MaxLength(20)]
    public string Role { get; set; } = "user"; // user, assistant, system

    [Required]
    public string Message { get; set; } = null!;

    public Guid? SessionId { get; set; }
}

public class ChatMessageResponse
{
    public Guid ChatMessageId { get; set; }
    public Guid UserId { get; set; }
    public string Role { get; set; } = null!;
    public string Message { get; set; } = null!;
    public Guid? SessionId { get; set; }
    public DateTime CreatedAt { get; set; }
}

// ── Misc shared DTOs ───────────────────────────────────────────────────────────

public class CreateCategoryRequest
{
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = null!;

    [MaxLength(20)]
    public string Type { get; set; } = "expense";

    public Guid? ParentId { get; set; }

    [MaxLength(100)]
    public string? IconName { get; set; }

    [MaxLength(20)]
    public string? Color { get; set; }
}

public class CreateIncomeProfileRequest
{
    [Required]
    public Guid UserId { get; set; }

    public decimal? DefaultAmount { get; set; }

    [MaxLength(50)]
    public string? Frequency { get; set; }

    public int? PaydayDay { get; set; }

    [MaxLength(150)]
    public string? SourceName { get; set; }

    public bool IsActive { get; set; } = true;
}

public class CreateInsightRequest
{
    [Required]
    public Guid UserId { get; set; }

    [Required]
    [MaxLength(50)]
    public string Type { get; set; } = null!;

    [Required]
    [MaxLength(300)]
    public string Title { get; set; } = null!;

    public string? SummaryText { get; set; }
    public string? AiReasoning { get; set; }
    public object? RelatedPatterns { get; set; }
    public object? ActionPlan { get; set; }
    public DateTime? PeriodStart { get; set; }
    public DateTime? PeriodEnd { get; set; }
}

public class CreateBehaviorPatternRequest
{
    [Required]
    public Guid UserId { get; set; }

    [Required]
    [MaxLength(100)]
    public string Type { get; set; } = null!;

    public double? ConfidenceScore { get; set; }
    public double? IntensityScore { get; set; }

    [MaxLength(30)]
    public string Status { get; set; } = "active";

    public DateTime? PeriodStart { get; set; }
    public DateTime? PeriodEnd { get; set; }
    public object? ExplanationData { get; set; }
}
