using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SalamHackApi.Models;

[Table("chat_messages")]
public class ChatMessage
{
    [Key]
    [Column("chat_message_id")]
    public Guid ChatMessageId { get; set; } = Guid.NewGuid();

    [Column("user_id")]
    public Guid UserId { get; set; }

    [Column("role")]
    [MaxLength(20)]
    public string Role { get; set; } = null!; // user, assistant, system

    [Column("message")]
    public string Message { get; set; } = null!;

    [Column("session_id")]
    public Guid? SessionId { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User User { get; set; } = null!;
}
