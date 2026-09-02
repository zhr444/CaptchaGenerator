using CaptchaGenerator.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// 1. Подключаем базу данных PostgreSQL
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

var app = builder.Build();

// 2. Включаем раздачу статических файлов (чтобы грузился наш wwwroot)
app.UseDefaultFiles(); // Ищет index.html по умолчанию
app.UseStaticFiles();  // Разрешает отдавать css и js

// 3. Создаем API-эндпоинт для генерации капчи
app.MapGet("/api/generate", async (string lang, int length, ApplicationDbContext db) =>
{
    // Достаем из базы все согласные выбранного языка
    var consonants = await db.LetterBase
        .Where(l => l.LangCode == lang && !l.IsVowel)
        .Select(l => l.Symbol)
        .ToListAsync();

    if (consonants.Count < length)
    {
        return Results.BadRequest(new { message = "Длина капчи больше количества доступных букв." });
    }

    // Выборка без возвращения (рандом без повторений)
    var random = new Random();
    var captchaArray = consonants
        .OrderBy(x => random.Next())
        .Take(length)
        .ToArray();

    var captchaResult = new string(captchaArray);

    // Возвращаем результат в формате JSON
    return Results.Ok(new { captcha = captchaResult });
});

app.Run();