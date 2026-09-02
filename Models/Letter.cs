using System.ComponentModel.DataAnnotations.Schema;

namespace CaptchaGenerator.Models;

[Table("letterbase")]
public class Letter
{
    [Column("id")]
    public int Id { get; set; }

    [Column("symbol")]
    public char Symbol { get; set; }

    [Column("langcode")]
    public string LangCode { get; set; } = string.Empty;

    [Column("isvowel")]
    public bool IsVowel { get; set; }
}