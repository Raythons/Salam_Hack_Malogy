using System.ComponentModel.DataAnnotations;

namespace SalamHackApi.DTOs;

public class CreateGoalRequest
{
    [Required]
    public Guid UserId { get; set; }

    [Required]
    [MaxLength(50)]
    public string Type { get; set; } = null!; // save, spend_limit, debt_reduction, category_limit

    public decimal? TargetAmount { get; set; }

    [MaxLength(30)]
    public string? Period { get; set; } // weekly, monthly, custom

    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }

    [MaxLength(20)]
    public string CreationSource { get; set; } = "user"; // user, ai, system

    [MaxLength(500)]
    public string? Description { get; set; }
}

public class UpdateGoalRequest
{
    public decimal? TargetAmount { get; set; }
    public string? Period { get; set; }
    public DateTime? EndDate { get; set; }
    public string? Status { get; set; }
    public decimal? ProgressAmount { get; set; }
    public string? Description { get; set; }
}

public class GoalResponse
{
    public Guid GoalId { get; set; }
    public Guid UserId { get; set; }
    public string Type { get; set; } = null!;
    public decimal? TargetAmount { get; set; }
    public string? Period { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string Status { get; set; } = null!;
    public bool IsAchieved { get; set; }
    public DateTime? AchievedAt { get; set; }
    public decimal ProgressAmount { get; set; }
    public string CreationSource { get; set; } = null!;
    public string? Description { get; set; }
    public double? ProgressPercentage { get; set; }
    public DateTime CreatedAt { get; set; }
}
