using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace SalamHackApi.Models;

[Table("goals")]
public class Goal
{
    [Key]
    [Column("goal_id")]
    public Guid GoalId { get; set; } = Guid.NewGuid();

    [Column("user_id")]
    public Guid UserId { get; set; }

    [Column("type")]
    [MaxLength(50)]
    public string Type { get; set; } = null!; // save, spend_limit, debt_reduction, category_limit

    [Column("target_amount", TypeName = "numeric(12,2)")]
    public decimal? TargetAmount { get; set; }

    [Column("period")]
    [MaxLength(30)]
    public string? Period { get; set; } // weekly, monthly, custom

    [Column("start_date")]
    public DateTime? StartDate { get; set; }

    [Column("end_date")]
    public DateTime? EndDate { get; set; }

    [Column("status")]
    [MaxLength(30)]
    public string Status { get; set; } = "active"; // active, paused, completed, cancelled

    [Column("is_achieved")]
    public bool IsAchieved { get; set; } = false;

    [Column("achieved_at")]
    public DateTime? AchievedAt { get; set; }

    [Column("progress_amount", TypeName = "numeric(12,2)")]
    public decimal ProgressAmount { get; set; } = 0;

    [Column("creation_source")]
    [MaxLength(20)]
    public string CreationSource { get; set; } = "user"; // user, ai, system

    [Column("description")]
    [MaxLength(500)]
    public string? Description { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User User { get; set; } = null!;
}
