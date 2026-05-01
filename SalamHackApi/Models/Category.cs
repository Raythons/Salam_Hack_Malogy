using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SalamHackApi.Models;

[Table("categories")]
public class Category
{
    [Key]
    [Column("category_id")]
    public Guid CategoryId { get; set; } = Guid.NewGuid();

    [Column("name")]
    [MaxLength(100)]
    public string Name { get; set; } = null!;

    [Column("type")]
    [MaxLength(20)]
    public string Type { get; set; } = "expense"; // expense | income

    [Column("parent_id")]
    public Guid? ParentId { get; set; }

    [Column("icon_name")]
    [MaxLength(100)]
    public string? IconName { get; set; }

    [Column("color")]
    [MaxLength(20)]
    public string? Color { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Self-referencing navigation
    public Category? Parent { get; set; }
    public ICollection<Category> Children { get; set; } = [];
    public ICollection<Transaction> Transactions { get; set; } = [];
}
