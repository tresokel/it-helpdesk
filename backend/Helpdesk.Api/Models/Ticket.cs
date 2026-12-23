using Helpdesk.Api.Models.Enums;

namespace Helpdesk.Api.Models;

public class Ticket
{
    public int Id { get; set; }
    public string TicketNumber { get; set; } = string.Empty; // e.g. TSU-2026-0001
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public TicketStatus Status { get; set; } = TicketStatus.Open;
    public TicketPriority Priority { get; set; } = TicketPriority.Medium;

    public int CategoryId { get; set; }
    public int DepartmentId { get; set; }
    public int RequesterId { get; set; }
    public int? AssignedToId { get; set; }

    public string? Location { get; set; }
    public string? AssetTag { get; set; }
    public string? ResolutionSummary { get; set; }

    public DateTime? DueAt { get; set; }
    public DateTime? ResolvedAt { get; set; }
    public DateTime? ClosedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public TicketCategory Category { get; set; } = null!;
    public Department Department { get; set; } = null!;
    public User Requester { get; set; } = null!;
    public User? AssignedTo { get; set; }

    public ICollection<TicketComment> Comments { get; set; } = new List<TicketComment>();
    public ICollection<TicketActivityLog> ActivityLogs { get; set; } = new List<TicketActivityLog>();
}