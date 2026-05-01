using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SalamHackApi.Data;
using SalamHackApi.DTOs;
using SalamHackApi.Models;

namespace SalamHackApi.Controllers;

[ApiController]
[Route("api/transactions")]
public class TransactionsController : ControllerBase
{
    private readonly AppDbContext _db;

    public TransactionsController(AppDbContext db) => _db = db;

    /// <summary>Get all transactions for a user</summary>
    [HttpGet("user/{userId}")]
    public async Task<ActionResult<List<TransactionResponse>>> GetByUser(
        Guid userId,
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        [FromQuery] string? mood,
        [FromQuery] Guid? categoryId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var query = _db.Transactions
            .Include(t => t.Category)
            .Where(t => t.UserId == userId);

        if (from.HasValue) query = query.Where(t => t.TransactionTime >= from.Value);
        if (to.HasValue)   query = query.Where(t => t.TransactionTime <= to.Value);
        if (!string.IsNullOrWhiteSpace(mood)) query = query.Where(t => t.UserMoodTag == mood);
        if (categoryId.HasValue) query = query.Where(t => t.CategoryId == categoryId.Value);

        var items = await query
            .OrderByDescending(t => t.TransactionTime)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(t => MapResponse(t))
            .ToListAsync();

        return Ok(items);
    }

    /// <summary>Get single transaction</summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<TransactionResponse>> GetById(Guid id)
    {
        var t = await _db.Transactions.Include(t => t.Category).FirstOrDefaultAsync(t => t.TransactionId == id);
        return t == null ? NotFound() : Ok(MapResponse(t));
    }

    /// <summary>Create a new transaction</summary>
    [HttpPost]
    public async Task<ActionResult<TransactionResponse>> Create([FromBody] CreateTransactionRequest req)
    {
        var userExists = await _db.Users.AnyAsync(u => u.UserId == req.UserId);
        if (!userExists) return BadRequest(new { message = "User not found." });

        var tx = new Transaction
        {
            TransactionId = Guid.NewGuid(),
            UserId = req.UserId,
            CategoryId = req.CategoryId,
            Amount = req.Amount,
            Currency = req.Currency,
            Merchant = req.Merchant,
            Description = req.Description,
            TransactionTime = req.TransactionTime,
            PaymentMethod = req.PaymentMethod,
            UserMoodTag = req.UserMoodTag,
            SourceType = req.SourceType ?? "manual",
            Location = req.Location,
            Notes = req.Notes,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _db.Transactions.Add(tx);
        await _db.SaveChangesAsync();

        await _db.Entry(tx).Reference(t => t.Category).LoadAsync();
        return CreatedAtAction(nameof(GetById), new { id = tx.TransactionId }, MapResponse(tx));
    }

    /// <summary>Update a transaction</summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<TransactionResponse>> Update(Guid id, [FromBody] UpdateTransactionRequest req)
    {
        var tx = await _db.Transactions.FindAsync(id);
        if (tx == null) return NotFound();

        if (req.CategoryId.HasValue) tx.CategoryId = req.CategoryId;
        if (req.Amount.HasValue) tx.Amount = req.Amount.Value;
        if (req.Merchant != null) tx.Merchant = req.Merchant;
        if (req.Description != null) tx.Description = req.Description;
        if (req.TransactionTime.HasValue) tx.TransactionTime = req.TransactionTime.Value;
        if (req.PaymentMethod != null) tx.PaymentMethod = req.PaymentMethod;
        if (req.UserMoodTag != null) tx.UserMoodTag = req.UserMoodTag;
        if (req.Notes != null) tx.Notes = req.Notes;
        tx.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        await _db.Entry(tx).Reference(t => t.Category).LoadAsync();
        return Ok(MapResponse(tx));
    }

    /// <summary>Delete a transaction</summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var tx = await _db.Transactions.FindAsync(id);
        if (tx == null) return NotFound();
        _db.Transactions.Remove(tx);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private static TransactionResponse MapResponse(Transaction t) => new()
    {
        TransactionId = t.TransactionId,
        UserId = t.UserId,
        CategoryId = t.CategoryId,
        CategoryName = t.Category?.Name,
        Amount = t.Amount,
        Currency = t.Currency,
        Merchant = t.Merchant,
        Description = t.Description,
        TransactionTime = t.TransactionTime,
        PaymentMethod = t.PaymentMethod,
        UserMoodTag = t.UserMoodTag,
        SourceType = t.SourceType,
        Location = t.Location,
        Notes = t.Notes,
        CreatedAt = t.CreatedAt
    };
}
