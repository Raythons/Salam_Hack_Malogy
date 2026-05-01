using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SalamHackApi.Models;

[Table("users")]
public class User
{
    [Key]
    [Column("user_id")]
    public Guid UserId { get; set; } = Guid.NewGuid();

    [Column("first_name")]
    [MaxLength(100)]
    public string? FirstName { get; set; }

    [Column("last_name")]
    [MaxLength(100)]
    public string? LastName { get; set; }

    [Column("email")]
    [MaxLength(255)]
    public string Email { get; set; } = null!;

    [Column("password_hash")]
    public string PasswordHash { get; set; } = null!;

    [Column("preferred_currency")]
    [MaxLength(10)]
    public string? PreferredCurrency { get; set; } = "USD";

    [Column("timezone")]
    [MaxLength(100)]
    public string? Timezone { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<Transaction> Transactions { get; set; } = [];
    public ICollection<Goal> Goals { get; set; } = [];
    public ICollection<FinancialSnapshot> FinancialSnapshots { get; set; } = [];
    public ICollection<BehaviorPattern> BehaviorPatterns { get; set; } = [];
    public ICollection<Insight> Insights { get; set; } = [];
    public ICollection<ChatMessage> ChatMessages { get; set; } = [];
    public ICollection<AiContextSnapshot> AiContextSnapshots { get; set; } = [];
    public ICollection<IncomeProfile> IncomeProfiles { get; set; } = [];
}
