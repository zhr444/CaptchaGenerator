using CaptchaGenerator.Models;
using Microsoft.EntityFrameworkCore;

namespace CaptchaGenerator.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    // Имя свойства должно совпадать с именем таблицы в твоей базе данных
    public DbSet<Letter> LetterBase { get; set; } 
}