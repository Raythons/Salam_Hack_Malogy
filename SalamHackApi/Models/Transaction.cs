using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace SalamHackApi.Models;

[Table("transactions")]
public class Transaction
{
    [Key]
    [Column("transaction_id")]
    public Guid TransactionId { get; set; } = Guid.NewGuid();

    [Column("user_id")]
    public Guid UserId { get; set; }

    [Column("category_id")]
    public Guid? CategoryId { get; set; }

    [Column("amount", TypeName = "numeric(12,2)")]
    public decimal Amount { get; set; }

    [Column("currency")]
    [MaxLength(10)]
    public string Currency { get; set; } = "USD";

    [Column("merchant")]
    [MaxLength(200)]
    public string? Merchant { get; set; }

    [Column("description")]
    [MaxLength(500)]
    public string? Description { get; set; }

    [Column("transaction_time")]
    public DateTime TransactionTime { get; set; } = DateTime.UtcNow;

    [Column("payment_method")]
    [MaxLength(50)]
    public string? PaymentMethod { get; set; } // cash, card, apple_pay, bank_transfer

    [Column("user_mood_tag")]
    [MaxLength(50)]
    public string? UserMoodTag { get; set; } // stress, reward, impulse, boredom, social, necessity, habit, fatigue, celebration, anxiety, unknown

    [Column("source_type")]
    [MaxLength(50)]
    public string? SourceType { get; set; } = "manual"; // manual, imported, recurring, bank_sync

    [Column("location")]
    [MaxLength(300)]
    public string? Location { get; set; }

    [Column("notes")]
    [MaxLength(1000)]
    public string? Notes { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User User { get; set; } = null!;
    public Category? Category { get; set; }
}
