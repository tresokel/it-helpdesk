using System.ComponentModel.DataAnnotations;
using Helpdesk.Api.Models.Enums;

namespace Helpdesk.Api.DTOs.Tickets;

public class CreateTicketRequest
{
    [Required, StringLength(200, MinimumLength = 5)]
    public string Title { get; set; } = string.Empty;

    [Required, StringLength(4000, MinimumLength = 10)]
    public string Description { get; set; } = string.Empty;

    [Required]
    public int CategoryId { get; set; }

    public int? DepartmentId { get; set; }
    public TicketPriority Priority { get; set; } = TicketPriority.Medium;
    public string? Location { get; set; }
    public string? AssetTag { get; set; }
}

public class AssignTicketRequest
{
    public int? AssignedToId { get; set; } // null = unassign
}

public class UpdateStatusRequest
{
    [Required]
    public TicketStatus Status { get; set; }
    public string? ResolutionSummary { get; set; }
}

public class CreateCommentRequest
{
    [Required, StringLength(2000, MinimumLength = 1)]
    public string Message { get; set; } = string.Empty;
    public bool IsInternal { get; set; } = false; // only IT Support/Admin can set true
}

public class CommentDto
{
    public int Id { get; set; }
    public string AuthorName { get; set; } = string.Empty;
    public UserRole AuthorRole { get; set; }
    public string Message { get; set; } = string.Empty;
    public bool IsInternal { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class ActivityLogDto
{
    public int Id { get; set; }
    public string Action { get; set; } = string.Empty;
    public string? Details { get; set; }
    public string PerformedByName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class TicketDto
{
    public int Id { get; set; }
    public string TicketNumber { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public TicketStatus Status { get; set; }
    public TicketPriority Priority { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public string DepartmentName { get; set; } = string.Empty;
    public string RequesterName { get; set; } = string.Empty;
    public string? AssignedToName { get; set; }
    public string? Location { get; set; }
    public string? AssetTag { get; set; }
    public string? ResolutionSummary { get; set; }
    public DateTime? DueAt { get; set; }
    public bool IsOverdue { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<CommentDto> Comments { get; set; } = new();
    public List<ActivityLogDto> ActivityLogs { get; set; } = new();
}