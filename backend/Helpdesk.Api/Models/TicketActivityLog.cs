namespace Helpdesk.Api.Models;

public class TicketActivityLog
{
    public int Id { get; set; }
    public int TicketId { get; set; }
    public int PerformedById { get; set; }
    public string Action { get; set; } = string.Empty;
    public string? Details { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Ticket Ticket { get; set; } = null!;
    public User PerformedBy { get; set; } = null!;
}