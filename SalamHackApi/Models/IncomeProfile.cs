using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace SalamHackApi.Models;

[Table("income_profiles")]
public class IncomeProfile
{
    [Key]
    [Column("income_profile_id")]
    public Guid IncomeProfileId { get; set; } = Guid.NewGuid();

    [Column("user_id")]
    public Guid UserId { get; set; }

    [Column("default_amount", TypeName = "numeric(12,2)")]
    public decimal? DefaultAmount { get; set; }

    [Column("frequency")]
    [MaxLength(50)]
    public string? Frequency { get; set; } // monthly, weekly, bi-weekly

    [Column("payday_day")]
    public int? PaydayDay { get; set; } // day of month or week

    [Column("source_name")]
    [MaxLength(150)]
    public string? SourceName { get; set; }

    [Column("is_active")]
    public bool IsActive { get; set; } = true;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User User { get; set; } = null!;
}
