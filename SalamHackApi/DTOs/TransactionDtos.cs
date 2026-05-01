using System.ComponentModel.DataAnnotations;

namespace SalamHackApi.DTOs;

public class CreateTransactionRequest
{
    [Required]
    public Guid UserId { get; set; }

    public Guid? CategoryId { get; set; }

    [Required]
    public decimal Amount { get; set; }

    [MaxLength(10)]
    public string Currency { get; set; } = "USD";

    [MaxLength(200)]
    public string? Merchant { get; set; }

    [MaxLength(500)]
    public string? Description { get; set; }

    public DateTime TransactionTime { get; set; } = DateTime.UtcNow;

    [MaxLength(50)]
    public string? PaymentMethod { get; set; }

    [MaxLength(50)]
    public string? UserMoodTag { get; set; }

    [MaxLength(50)]
    public string? SourceType { get; set; } = "manual";

    [MaxLength(300)]
    public string? Location { get; set; }

    [MaxLength(1000)]
    public string? Notes { get; set; }
}

public class UpdateTransactionRequest
{
    public Guid? CategoryId { get; set; }
    public decimal? Amount { get; set; }
    public string? Merchant { get; set; }
    public string? Description { get; set; }
    public DateTime? TransactionTime { get; set; }
    public string? PaymentMethod { get; set; }
    public string? UserMoodTag { get; set; }
    public string? Notes { get; set; }
}

public class TransactionResponse
{
    public Guid TransactionId { get; set; }
    public Guid UserId { get; set; }
    public Guid? CategoryId { get; set; }
    public string? CategoryName { get; set; }
    public decimal Amount { get; set; }
    public string Currency { get; set; } = null!;
    public string? Merchant { get; set; }
    public string? Description { get; set; }
    public DateTime TransactionTime { get; set; }
    public string? PaymentMethod { get; set; }
    public string? UserMoodTag { get; set; }
    public string? SourceType { get; set; }
    public string? Location { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
}
