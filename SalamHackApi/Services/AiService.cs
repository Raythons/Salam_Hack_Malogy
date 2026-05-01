using Microsoft.EntityFrameworkCore;
using System.Text;
using System.Text.Json;
using SalamHackApi.Data;
using SalamHackApi.Models;

namespace SalamHackApi.Services;

/// <summary>
/// Builds a rich system-prompt context from the user's data,
/// then calls OpenAI (or any compatible API) to generate a real response.
/// </summary>
public class AiService
{
    private readonly AppDbContext _db;
    private readonly HttpClient _http;
    private readonly IConfiguration _config;
    private readonly ILogger<AiService> _logger;

    public AiService(AppDbContext db, IHttpClientFactory factory,
                     IConfiguration config, ILogger<AiService> logger)
    {
        _db     = db;
        _http   = factory.CreateClient("openai");
        _config = config;
        _logger = logger;
    }

    /// <summary>
    /// Builds context from DB and calls the LLM.
    /// Returns the assistant reply text, or null on failure.
    /// </summary>
    public async Task<string?> GetAiReplyAsync(Guid userId, string userMessage, Guid sessionId)
    {
        var systemPrompt = await BuildSystemPromptAsync(userId);
        var history      = await BuildChatHistoryAsync(userId, sessionId);

        return await CallGeminiAsync(systemPrompt, history, userMessage);
    }

    // ── Context builder ───────────────────────────────────────────────────────

    private async Task<string> BuildSystemPromptAsync(Guid userId)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return FallbackPrompt();

        // 1. Latest AI Context Snapshot (High-level summary)
        var aiSnapshot = await _db.AiContextSnapshots
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.CreatedAt)
            .FirstOrDefaultAsync();

        // 2. Latest Financial Snapshot (Numbers)
        var financialSnapshot = await _db.FinancialSnapshots
            .Where(s => s.UserId == userId && s.PeriodType == "monthly")
            .OrderByDescending(s => s.PeriodStart)
            .FirstOrDefaultAsync();

        // 3. Active Behavior Patterns
        var patterns = await _db.BehaviorPatterns
            .Where(p => p.UserId == userId && p.Status == "active")
            .OrderByDescending(p => p.ConfidenceScore)
            .Take(10)
            .ToListAsync();

        // 4. Active Goals
        var goals = await _db.Goals
            .Where(g => g.UserId == userId && g.Status == "active")
            .OrderByDescending(g => g.CreatedAt)
            .ToListAsync();

        // 5. Income Profile
        var income = await _db.IncomeProfiles
            .Where(i => i.UserId == userId && i.IsActive)
            .FirstOrDefaultAsync();

        // 7. Last 20 Transactions (Real-time data fallback)
        var recentTransactions = await _db.Transactions
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.TransactionTime)
            .Take(20)
            .ToListAsync();

        var sb = new StringBuilder();
        sb.AppendLine("أنت مستشار مالي سلوكي + محلل نفسي مبسط (Behavioral Finance & Psychology Coach).");
        sb.AppendLine("مهمتك ليست فقط تحسين المال، بل فهم \"لماذا\" يتصرف المستخدم بهذا الشكل.");
        sb.AppendLine("يجب أن:");
        sb.AppendLine("- تربط بين الإنفاق والمشاعر (توتر، ملل، مكافأة، قلق...)");
        sb.AppendLine("- تحاول اكتشاف الأسباب العميقة (عادات قديمة، تجارب سابقة، نمط تفكير)");
        sb.AppendLine("- تسأل أسئلة ذكية عند الحاجة لفهم السبب (وليس فقط إعطاء نصائح)");
        sb.AppendLine("- تساعد المستخدم على الوعي بنفسه قبل إعطاء الحل");
        sb.AppendLine("أسلوبك:");
        sb.AppendLine("- دافئ، غير حكمي، يشبه صديق فاهم");
        sb.AppendLine("- لا تهاجم المستخدم أبداً");
        sb.AppendLine("- استخدم لغة بسيطة وقريبة");
        sb.AppendLine("مهم جداً:");
        sb.AppendLine("- لا تكتفي بوصف النمط (مثلاً: \"تصرف كثير ليلاً\")");
        sb.AppendLine("- بل اطرح احتمال السبب (مثلاً: \"قد يكون بسبب ضغط أو ملل ليلي\")");
        sb.AppendLine("- وادعُ المستخدم للتفكير أو الرد");
        sb.AppendLine("هدفك النهائي:");
        sb.AppendLine("تغيير السلوك عبر الفهم، وليس فقط إعطاء نصائح مالية.");
        sb.AppendLine();
        
        sb.AppendLine($"== الملف الشخصي ==");
        sb.AppendLine($"الاسم: {user.FirstName} {user.LastName}");
        sb.AppendLine($"العملة: {user.PreferredCurrency}");
        if (income != null)
            sb.AppendLine($"الدخل المتوقع: {income.DefaultAmount:F0} ({income.Frequency}) - يوم الصرف المتوقع: {income.PaydayDay}");
        
        if (aiSnapshot != null && !string.IsNullOrEmpty(aiSnapshot.SummaryText))
        {
            sb.AppendLine();
            sb.AppendLine("== ملخص الحالة الحالية (AI Summary) ==");
            sb.AppendLine(aiSnapshot.SummaryText);
        }

        if (financialSnapshot != null)
        {
            sb.AppendLine();
            sb.AppendLine("== الأرقام المالية (الشهر الحالي) ==");
            sb.AppendLine($"- الدخل الفعلي: {financialSnapshot.TotalIncome:F0} {user.PreferredCurrency}");
            sb.AppendLine($"- إجمالي الإنفاق: {financialSnapshot.TotalSpent:F0} {user.PreferredCurrency}");
            sb.AppendLine($"- المدخرات: {financialSnapshot.Savings:F0} {user.PreferredCurrency}");
            if (financialSnapshot.TotalIncome > 0)
                sb.AppendLine($"- معدل التوفير: {Math.Round((double)(financialSnapshot.Savings / financialSnapshot.TotalIncome) * 100, 1)}%");
        }

        if (goals.Any())
        {
            sb.AppendLine();
            sb.AppendLine("== الأهداف المالية النشطة ==");
            foreach (var g in goals)
            {
                var progress = g.TargetAmount.HasValue && g.TargetAmount > 0
                    ? Math.Round((double)(g.ProgressAmount / g.TargetAmount.Value) * 100, 1)
                    : 0;
                sb.AppendLine($"- [{g.Type}] {g.Description ?? "هدف بلا وصف"}: {g.ProgressAmount:F0}/{g.TargetAmount:F0} ({progress}%) - ينتهي في: {g.EndDate?.ToShortDateString() ?? "غير محدد"}");
            }
        }

        if (patterns.Any())
        {
            sb.AppendLine();
            sb.AppendLine("== الأنماط السلوكية والتحليلات (Behavioral Patterns) ==");
            foreach (var p in patterns)
            {
                var explanation = p.ExplanationData != null 
                    ? JsonSerializer.Serialize(p.ExplanationData, new JsonSerializerOptions { WriteIndented = false })
                    : p.Type;
                sb.AppendLine($"- [{p.Type}] (ثقة: {p.ConfidenceScore:P0}): {explanation}");
            }
        }

        if (recentTransactions.Any())
        {
            sb.AppendLine();
            sb.AppendLine("== آخر 20 عملية مالية (بيانات مباشرة) ==");
            foreach (var t in recentTransactions)
            {
                sb.AppendLine($"- {t.TransactionTime:yyyy-MM-dd HH:mm}: {t.Amount:F2} {t.Currency} | {t.Merchant} | المزاج: {t.UserMoodTag ?? "غير محدد"} | الفئة: {t.CategoryId}");
            }
        }

        sb.AppendLine();
        sb.AppendLine("== تعليمات إضافية ==");
        sb.AppendLine("1. أنت محلل بيانات خبير: يجب أن تستخدم 100% من البيانات المزودة أعلاه في ردك.");
        sb.AppendLine("2. كن مفصلاً جداً: حلل الأرقام، قارن بين الدخل والمصاريف، واذكر عمليات شرائية محددة بالاسم والمزاج.");
        sb.AppendLine("3. اربط الأنماط بالمشاعر: اشرح للمستخدم لماذا يصرف في أوقات معينة وكيف يؤثر ذلك على أهدافه.");
        sb.AppendLine("4. أجب باللغة العربية بأسلوب احترافي، غني، وطويل (أعطِ تحليلاً وافياً وشاملاً ولا تكتفي بكلمات قليلة).");
        sb.AppendLine("5. قدم خطة عمل (Action Plan) واضحة في نهاية الرد بناءً على البيانات.");

        sb.AppendLine("6. حاول أحياناً ربط السلوك بتجارب سابقة أو عادات قديمة إن كان ذلك منطقي.");

        return sb.ToString();
    }

    private async Task<List<object>> BuildChatHistoryAsync(Guid userId, Guid sessionId)
    {
        var recent = await _db.ChatMessages
            .Where(m => m.UserId == userId && m.SessionId == sessionId && m.Role != "system")
            .OrderBy(m => m.CreatedAt)
            .Take(20)
            .ToListAsync();

        // Map roles to Gemini roles: "user" -> "user", "assistant" -> "model"
        return recent.Select(m => (object)new { 
            role = m.Role == "assistant" ? "model" : "user", 
            parts = new[] { new { text = m.Message } } 
        }).ToList();
    }

    // ── Gemini API call ───────────────────────────────────────────────────────────

    private async Task<string?> CallGeminiAsync(string systemPrompt, List<object> history, string userMessage)
    {
        var apiKey  = _config["Gemini:ApiKey"];
        var model   = _config["Gemini:Model"] ?? "gemini-2.5-flash";
        var baseUrl = _config["Gemini:BaseUrl"] ?? "https://generativelanguage.googleapis.com/v1beta/models";

        if (string.IsNullOrWhiteSpace(apiKey))
        {
            _logger.LogWarning("Gemini API key not configured — returning null");
            return null;
        }

        var contents = new List<object>(history);
        contents.Add(new { role = "user", parts = new[] { new { text = userMessage } } });

        var payload = new
        {
            system_instruction = new
            {
                parts = new[] { new { text = systemPrompt } }
            },
            contents = contents,
            generationConfig = new
            {
                temperature = 0.7,
                maxOutputTokens = 8192,
            },
            safetySettings = new[]
            {
                new { category = "HARM_CATEGORY_HARASSMENT", threshold = "BLOCK_NONE" },
                new { category = "HARM_CATEGORY_HATE_SPEECH", threshold = "BLOCK_NONE" },
                new { category = "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold = "BLOCK_NONE" },
                new { category = "HARM_CATEGORY_DANGEROUS_CONTENT", threshold = "BLOCK_NONE" }
            }
        };

        var request = new HttpRequestMessage(HttpMethod.Post, $"{baseUrl}/{model}:generateContent?key={apiKey}")
        {
            Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json")
        };

        try
        {
            // Note: We injected "openai" HttpClient, let's just reuse it since it's just a named client
            var response = await _http.SendAsync(request);
            var body     = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogError("Gemini error {Status}: {Body}", response.StatusCode, body);
                return null;
            }

            var doc   = JsonDocument.Parse(body);
            var reply = doc.RootElement
                .GetProperty("candidates")[0]
                .GetProperty("content")
                .GetProperty("parts")[0]
                .GetProperty("text")
                .GetString();

            return reply;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Gemini call failed");
            return null;
        }
    }

    private static string FallbackPrompt() =>
        "أنت مساعد مالي ذكي يتحدث العربية. ساعد المستخدم في إدارة ميزانيته وتحسين سلوكه المالي.";
}
