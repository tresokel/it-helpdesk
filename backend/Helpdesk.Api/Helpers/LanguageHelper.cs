using Helpdesk.Api.Models.Enums;

namespace Helpdesk.Api.Helpers;

public static class LanguageHelper
{
    public static bool IsIndonesian(HttpRequest request)
    {
        var raw = request.Query["lang"].FirstOrDefault()
            ?? request.Headers["X-Language"].FirstOrDefault()
            ?? request.Headers.AcceptLanguage.FirstOrDefault()
            ?? "en";

        return raw.Trim().StartsWith("id", StringComparison.OrdinalIgnoreCase);
    }

    public static string Pick(HttpRequest req, string en, string? id)
        => IsIndonesian(req) && !string.IsNullOrWhiteSpace(id) ? id : en;

    public static string StatusLabel(TicketStatus s, bool id) => s switch
    {
        TicketStatus.Open => id ? "Terbuka" : "Open",
        TicketStatus.InProgress => id ? "Sedang Diproses" : "In Progress",
        TicketStatus.WaitingUser => id ? "Menunggu Pengguna" : "Waiting User",
        TicketStatus.Resolved => id ? "Terselesaikan" : "Resolved",
        TicketStatus.Closed => id ? "Ditutup" : "Closed",
        _ => s.ToString()
    };

    public static string PriorityLabel(TicketPriority p, bool id) => p switch
    {
        TicketPriority.Low => id ? "Rendah" : "Low",
        TicketPriority.Medium => id ? "Sedang" : "Medium",
        TicketPriority.High => id ? "Tinggi" : "High",
        TicketPriority.Critical => id ? "Kritis" : "Critical",
        _ => p.ToString()
    };
}