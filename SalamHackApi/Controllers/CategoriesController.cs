using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SalamHackApi.Data;
using SalamHackApi.DTOs;
using SalamHackApi.Models;

namespace SalamHackApi.Controllers;

[ApiController]
[Route("api/categories")]
public class CategoriesController : ControllerBase
{
    private readonly AppDbContext _db;

    public CategoriesController(AppDbContext db) => _db = db;

    /// <summary>Get all categories (optionally filter by type)</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? type)
    {
        var query = _db.Categories.AsQueryable();
        if (!string.IsNullOrWhiteSpace(type)) query = query.Where(c => c.Type == type);

        var categories = await query.OrderBy(c => c.Name).ToListAsync();
        return Ok(categories);
    }

    /// <summary>Create a new category</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCategoryRequest req)
    {
        if (req.ParentId.HasValue)
        {
            var parentExists = await _db.Categories.AnyAsync(c => c.CategoryId == req.ParentId.Value);
            if (!parentExists) return BadRequest(new { message = "Parent category not found." });
        }

        var cat = new Category
        {
            CategoryId = Guid.NewGuid(),
            Name = req.Name,
            Type = req.Type,
            ParentId = req.ParentId,
            IconName = req.IconName,
            Color = req.Color,
            CreatedAt = DateTime.UtcNow
        };

        _db.Categories.Add(cat);
        await _db.SaveChangesAsync();
        return Created($"/api/categories/{cat.CategoryId}", cat);
    }

    /// <summary>Delete a category</summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var cat = await _db.Categories.FindAsync(id);
        if (cat == null) return NotFound();
        _db.Categories.Remove(cat);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
