using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SalamHackApi.Data;
using SalamHackApi.DTOs;
using SalamHackApi.Models;

namespace SalamHackApi.Controllers;

[ApiController]
[Route("api/goals")]
public class GoalsController : ControllerBase
{
    private readonly AppDbContext _db;

    public GoalsController(AppDbContext db) => _db = db;

    /// <summary>Get all goals for a user</summary>
    [HttpGet("user/{userId}")]
    public async Task<ActionResult<List<GoalResponse>>> GetByUser(Guid userId, [FromQuery] string? status)
    {
        var query = _db.Goals.Where(g => g.UserId == userId);
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(g => g.Status == status);

        var goals = await query.OrderByDescending(g => g.CreatedAt).ToListAsync();
        return Ok(goals.Select(MapResponse).ToList());
    }

    /// <summary>Get a single goal</summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<GoalResponse>> GetById(Guid id)
    {
        var g = await _db.Goals.FindAsync(id);
        return g == null ? NotFound() : Ok(MapResponse(g));
    }

    /// <summary>Create a new goal</summary>
    [HttpPost]
    public async Task<ActionResult<GoalResponse>> Create([FromBody] CreateGoalRequest req)
    {
        var userExists = await _db.Users.AnyAsync(u => u.UserId == req.UserId);
        if (!userExists) return BadRequest(new { message = "User not found." });

        var goal = new Goal
        {
            GoalId = Guid.NewGuid(),
            UserId = req.UserId,
            Type = req.Type,
            TargetAmount = req.TargetAmount,
            Period = req.Period,
            StartDate = req.StartDate ?? DateTime.UtcNow,
            EndDate = req.EndDate,
            Status = "active",
            IsAchieved = false,
            ProgressAmount = 0,
            CreationSource = req.CreationSource,
            Description = req.Description,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _db.Goals.Add(goal);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = goal.GoalId }, MapResponse(goal));
    }

    /// <summary>Update a goal</summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<GoalResponse>> Update(Guid id, [FromBody] UpdateGoalRequest req)
    {
        var goal = await _db.Goals.FindAsync(id);
        if (goal == null) return NotFound();

        if (req.TargetAmount.HasValue) goal.TargetAmount = req.TargetAmount;
        if (req.Period != null) goal.Period = req.Period;
        if (req.EndDate.HasValue) goal.EndDate = req.EndDate;
        if (req.Description != null) goal.Description = req.Description;
        if (req.ProgressAmount.HasValue)
        {
            goal.ProgressAmount = req.ProgressAmount.Value;
            if (goal.TargetAmount.HasValue && goal.ProgressAmount >= goal.TargetAmount)
            {
                goal.IsAchieved = true;
                goal.AchievedAt ??= DateTime.UtcNow;
                goal.Status = "completed";
            }
        }
        if (req.Status != null) goal.Status = req.Status;
        goal.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(MapResponse(goal));
    }

    /// <summary>Delete a goal</summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var goal = await _db.Goals.FindAsync(id);
        if (goal == null) return NotFound();
        _db.Goals.Remove(goal);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private static GoalResponse MapResponse(Goal g) => new()
    {
        GoalId = g.GoalId,
        UserId = g.UserId,
        Type = g.Type,
        TargetAmount = g.TargetAmount,
        Period = g.Period,
        StartDate = g.StartDate,
        EndDate = g.EndDate,
        Status = g.Status,
        IsAchieved = g.IsAchieved,
        AchievedAt = g.AchievedAt,
        ProgressAmount = g.ProgressAmount,
        CreationSource = g.CreationSource,
        Description = g.Description,
        ProgressPercentage = g.TargetAmount.HasValue && g.TargetAmount > 0
            ? Math.Round((double)(g.ProgressAmount / g.TargetAmount.Value) * 100, 2)
            : null,
        CreatedAt = g.CreatedAt
    };
}
