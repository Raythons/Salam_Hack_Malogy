using Microsoft.EntityFrameworkCore;
using SalamHackApi.Models;

namespace SalamHackApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<IncomeProfile> IncomeProfiles => Set<IncomeProfile>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Transaction> Transactions => Set<Transaction>();
    public DbSet<Goal> Goals => Set<Goal>();
    public DbSet<FinancialSnapshot> FinancialSnapshots => Set<FinancialSnapshot>();
    public DbSet<BehaviorPattern> BehaviorPatterns => Set<BehaviorPattern>();
    public DbSet<Insight> Insights => Set<Insight>();
    public DbSet<ChatMessage> ChatMessages => Set<ChatMessage>();
    public DbSet<AiContextSnapshot> AiContextSnapshots => Set<AiContextSnapshot>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ── Users ──────────────────────────────────────────────────────────────
        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(u => u.Email).IsUnique();
        });

        // ── IncomeProfiles ─────────────────────────────────────────────────────
        modelBuilder.Entity<IncomeProfile>(e =>
        {
            e.HasOne(ip => ip.User)
             .WithMany(u => u.IncomeProfiles)
             .HasForeignKey(ip => ip.UserId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // ── Categories (self-referencing) ──────────────────────────────────────
        modelBuilder.Entity<Category>(e =>
        {
            e.HasOne(c => c.Parent)
             .WithMany(c => c.Children)
             .HasForeignKey(c => c.ParentId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // ── Transactions ───────────────────────────────────────────────────────
        modelBuilder.Entity<Transaction>(e =>
        {
            e.HasOne(t => t.User)
             .WithMany(u => u.Transactions)
             .HasForeignKey(t => t.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(t => t.Category)
             .WithMany(c => c.Transactions)
             .HasForeignKey(t => t.CategoryId)
             .OnDelete(DeleteBehavior.SetNull);

            e.HasIndex(t => t.UserId);
            e.HasIndex(t => t.TransactionTime);
            e.HasIndex(t => t.UserMoodTag);
        });

        // ── Goals ──────────────────────────────────────────────────────────────
        modelBuilder.Entity<Goal>(e =>
        {
            e.HasOne(g => g.User)
             .WithMany(u => u.Goals)
             .HasForeignKey(g => g.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(g => g.UserId);
        });

        // ── FinancialSnapshots ─────────────────────────────────────────────────
        modelBuilder.Entity<FinancialSnapshot>(e =>
        {
            e.HasOne(fs => fs.User)
             .WithMany(u => u.FinancialSnapshots)
             .HasForeignKey(fs => fs.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(fs => new { fs.UserId, fs.PeriodStart, fs.PeriodEnd });
        });

        // ── BehaviorPatterns ───────────────────────────────────────────────────
        modelBuilder.Entity<BehaviorPattern>(e =>
        {
            e.HasOne(bp => bp.User)
             .WithMany(u => u.BehaviorPatterns)
             .HasForeignKey(bp => bp.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(bp => new { bp.UserId, bp.Type });
        });

        // ── Insights ───────────────────────────────────────────────────────────
        modelBuilder.Entity<Insight>(e =>
        {
            e.HasOne(i => i.User)
             .WithMany(u => u.Insights)
             .HasForeignKey(i => i.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(i => new { i.UserId, i.CreatedAt });
        });

        // ── ChatMessages ───────────────────────────────────────────────────────
        modelBuilder.Entity<ChatMessage>(e =>
        {
            e.Property(cm => cm.Message).HasColumnType("text");
            e.HasOne(cm => cm.User)
             .WithMany(u => u.ChatMessages)
             .HasForeignKey(cm => cm.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(cm => new { cm.UserId, cm.SessionId });
        });

        // ── AiContextSnapshots ─────────────────────────────────────────────────
        modelBuilder.Entity<AiContextSnapshot>(e =>
        {
            e.HasOne(ac => ac.User)
             .WithMany(u => u.AiContextSnapshots)
             .HasForeignKey(ac => ac.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(ac => new { ac.UserId, ac.PeriodStart });
        });

        // Seed default categories
        var foodId = Guid.Parse("11111111-0000-0000-0000-000000000001");
        var transportId = Guid.Parse("11111111-0000-0000-0000-000000000002");
        var shoppingId = Guid.Parse("11111111-0000-0000-0000-000000000003");
        var salaryId = Guid.Parse("11111111-0000-0000-0000-000000000004");
        var entertainmentId = Guid.Parse("11111111-0000-0000-0000-000000000005");
        var healthId = Guid.Parse("11111111-0000-0000-0000-000000000006");
        var foodDeliveryId = Guid.Parse("11111111-0000-0000-0000-000000000007");

        modelBuilder.Entity<Category>().HasData(
            new Category { CategoryId = foodId, Name = "Food", Type = "expense", IconName = "utensils", Color = "#F97316", CreatedAt = new DateTime(2023, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Category { CategoryId = foodDeliveryId, Name = "Food Delivery", Type = "expense", ParentId = foodId, IconName = "truck", Color = "#FB923C", CreatedAt = new DateTime(2023, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Category { CategoryId = transportId, Name = "Transport", Type = "expense", IconName = "car", Color = "#3B82F6", CreatedAt = new DateTime(2023, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Category { CategoryId = shoppingId, Name = "Shopping", Type = "expense", IconName = "shopping-bag", Color = "#A855F7", CreatedAt = new DateTime(2023, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Category { CategoryId = entertainmentId, Name = "Entertainment", Type = "expense", IconName = "gamepad-2", Color = "#EC4899", CreatedAt = new DateTime(2023, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Category { CategoryId = healthId, Name = "Health", Type = "expense", IconName = "heart-pulse", Color = "#22C55E", CreatedAt = new DateTime(2023, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Category { CategoryId = salaryId, Name = "Salary", Type = "income", IconName = "banknote", Color = "#10B981", CreatedAt = new DateTime(2023, 1, 1, 0, 0, 0, DateTimeKind.Utc) }
        );
    }
}
