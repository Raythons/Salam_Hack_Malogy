using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SalamHackApi.Data;
using SalamHackApi.DTOs;
using SalamHackApi.Models;
using SalamHackApi.Services;

namespace SalamHackApi.Controllers;

[ApiController]
[Route("api/chat")]
public class ChatController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly AiService _ai;
    private readonly SnapshotService _snapshots;
    private readonly PatternDetectionService _patterns;

    public ChatController(AppDbContext db, AiService ai, SnapshotService snapshots, PatternDetectionService patterns)
    {
        _db        = db;
        _ai        = ai;
        _snapshots = snapshots;
        _patterns  = patterns;
    }

    /// <summary>Get chat history for a user (optionally scoped to a session)</summary>
    [HttpGet("user/{userId}")]
    public async Task<ActionResult<List<ChatMessageResponse>>> GetHistory(
        Guid userId,
        [FromQuery] Guid? sessionId,
        [FromQuery] int limit = 100)
    {
        var query = _db.ChatMessages.Where(m => m.UserId == userId);
        if (sessionId.HasValue) query = query.Where(m => m.SessionId == sessionId.Value);

        var messages = await query
            .OrderBy(m => m.CreatedAt)
            .Take(limit)
            .Select(m => MapResponse(m))
            .ToListAsync();

        return Ok(messages);
    }

    /// <summary>
    /// Post a user message → get a real AI reply stored in DB.
    /// The response body contains the ASSISTANT message (not the user echo).
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ChatMessageResponse>> Post([FromBody] CreateChatMessageRequest req)
    {
        var userExists = await _db.Users.AnyAsync(u => u.UserId == req.UserId);
        if (!userExists) return BadRequest(new { message = "User not found." });

        var sessionId = req.SessionId ?? Guid.NewGuid();

        // ── Save user message ────────────────────────────────────────────
        var userMsg = new ChatMessage
        {
            ChatMessageId = Guid.NewGuid(),
            UserId        = req.UserId,
            Role          = req.Role,
            Message       = req.Message,
            SessionId     = sessionId,
            CreatedAt     = DateTime.UtcNow
        };
        _db.ChatMessages.Add(userMsg);
        await _db.SaveChangesAsync();

        // ── If this is a user message, get AI reply ──────────────────────
        if (req.Role == "user")
        {
            // ── TRIGGER AUTOMATIC ANALYSIS FOR DEMO ──────────────────────
            // We force a refresh of April 2026 snapshots and general pattern detection
            try {
                await _snapshots.ComputeMonthlyAsync(req.UserId, 2026, 4);
                await _patterns.DetectAsync(req.UserId, 30);
            } catch { /* ignore if fails, don't block chat */ }
            // ─────────────────────────────────────────────────────────────

            var replyText = await _ai.GetAiReplyAsync(req.UserId, req.Message, sessionId);

            // Fallback if OpenAI not configured / failed
            replyText ??= PickFallback();

            var aiMsg = new ChatMessage
            {
                ChatMessageId = Guid.NewGuid(),
                UserId        = req.UserId,
                Role          = "assistant",
                Message       = replyText,
                SessionId     = sessionId,
                CreatedAt     = DateTime.UtcNow
            };
            _db.ChatMessages.Add(aiMsg);
            await _db.SaveChangesAsync();

            // Return the assistant message (frontend appends it directly)
            return Ok(MapResponse(aiMsg));
        }

        // If caller explicitly saves an assistant message (e.g. seeding)
        return Ok(MapResponse(userMsg));
    }

    /// <summary>Clear chat history for a session</summary>
    [HttpDelete("user/{userId}/session/{sessionId}")]
    public async Task<IActionResult> ClearSession(Guid userId, Guid sessionId)
    {
        var messages = await _db.ChatMessages
            .Where(m => m.UserId == userId && m.SessionId == sessionId)
            .ToListAsync();
        _db.ChatMessages.RemoveRange(messages);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private static ChatMessageResponse MapResponse(ChatMessage m) => new()
    {
        ChatMessageId = m.ChatMessageId,
        UserId        = m.UserId,
        Role          = m.Role,
        Message       = m.Message,
        SessionId     = m.SessionId,
        CreatedAt     = m.CreatedAt
    };

    private static readonly string[] _fallbacks =
    [
        "شكراً لمشاركتك! سأحلل سلوكك المالي وأعود إليك بنصائح مخصصة.",
        "بناءً على بيانات إنفاقك، يمكنني مساعدتك في وضع خطة أفضل. هل تريد أن نبدأ بتحليل أكبر فئات إنفاقك؟",
        "لاحظت نمطاً مثيراً للاهتمام في معاملاتك. هل تريد أن نتحدث عنه بالتفصيل؟",
        "نصيحتي: حاول تتبع مشاعرك قبل كل عملية شراء. هذا يساعد كثيراً في الوعي المالي.",
        "الوعي المالي رحلة وليست وجهة. كل خطوة صغيرة تصنع فرقاً كبيراً على المدى البعيد.",
    ];
    private static int _fallbackIdx;
    private static string PickFallback() => _fallbacks[Interlocked.Increment(ref _fallbackIdx) % _fallbacks.Length];
}
