using Helpdesk.Api.Data;
using Helpdesk.Api.DTOs.Tickets;
using Helpdesk.Api.Models;
using Helpdesk.Api.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace Helpdesk.Api.Services;

public class TicketService
{
    private readonly AppDbContext _db;

    public TicketService(AppDbContext db) => _db = db;

    public async Task<List<TicketDto>> GetAllAsync(
        int userId, UserRole role, TicketStatus? status, TicketPriority? priority, string? search)
    {
        var query = BaseQuery().AsNoTracking();

        // Security rule: regular employees only see their own tickets
        if (role == UserRole.Employee)
            query = query.Where(t => t.RequesterId == userId);

        if (status.HasValue) query = query.Where(t => t.Status == status.Value);
        if (priority.HasValue) query = query.Where(t => t.Priority == priority.Value);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = $"%{search.Trim()}%";
            query = query.Where(t =>
                EF.Functions.ILike(t.TicketNumber, term) ||
                EF.Functions.ILike(t.Title, term));
        }

        var tickets = await query.OrderByDescending(t => t.CreatedAt).ToListAsync();
        var canSeeInternal = role != UserRole.Employee;
        return tickets.Select(t => ToDto(t, canSeeInternal)).ToList();
    }

    public async Task<(TicketDto? Ticket, string? Error, int StatusCode)> GetByIdAsync(int id, int userId, UserRole role)
    {
        var ticket = await BaseQuery().AsNoTracking().FirstOrDefaultAsync(t => t.Id == id);
        if (ticket is null) return (null, "Ticket not found.", 404);
        if (role == UserRole.Employee && ticket.RequesterId != userId)
            return (null, "You can only view your own tickets.", 403);

        return (ToDto(ticket, role != UserRole.Employee), null, 200);
    }

    public async Task<(TicketDto? Ticket, string? Error)> CreateAsync(CreateTicketRequest req, int userId)
    {
        var requester = await _db.Users.FindAsync(userId);
        var category = await _db.TicketCategories.FindAsync(req.CategoryId);
        if (requester is null || category is null)
            return (null, "Invalid user or category.");

        var deptId = req.DepartmentId ?? requester.DepartmentId;
        if (deptId is null) return (null, "DepartmentId is required.");

        var now = DateTime.UtcNow;
        var countThisYear = await _db.Tickets.CountAsync(t => t.CreatedAt.Year == now.Year);
        var ticketNumber = $"TSU-{now.Year}-{countThisYear + 1:D4}";

        var slaHours = req.Priority switch
        {
            TicketPriority.Critical => 4,
            TicketPriority.High => 8,
            TicketPriority.Low => 72,
            _ => category.DefaultSlaHours
        };

        var ticket = new Ticket
        {
            TicketNumber = ticketNumber,
            Title = req.Title.Trim(),
            Description = req.Description.Trim(),
            Priority = req.Priority,
            CategoryId = category.Id,
            DepartmentId = deptId.Value,
            RequesterId = userId,
            Location = req.Location?.Trim(),
            AssetTag = req.AssetTag?.Trim(),
            DueAt = now.AddHours(slaHours),
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Tickets.Add(ticket);
        await _db.SaveChangesAsync();

        _db.TicketActivityLogs.Add(new TicketActivityLog
        {
            TicketId = ticket.Id,
            PerformedById = userId,
            Action = "TicketCreated",
            Details = $"Ticket {ticketNumber} created ({req.Priority} priority).",
            CreatedAt = now
        });
        await _db.SaveChangesAsync();

        var created = await BaseQuery().AsNoTracking().FirstAsync(t => t.Id == ticket.Id);
        return (ToDto(created, requester.Role != UserRole.Employee), null);
    }

    public async Task<(TicketDto? Ticket, string? Error)> AssignAsync(int ticketId, int? assignedToId, int performedById)
    {
        var ticket = await _db.Tickets.FindAsync(ticketId);
        if (ticket is null) return (null, "Ticket not found.");

        string details;
        if (assignedToId.HasValue)
        {
            var agent = await _db.Users.FindAsync(assignedToId.Value);
            if (agent is null || agent.Role == UserRole.Employee)
                return (null, "Assignee must be an IT Support or Admin user.");

            ticket.AssignedToId = agent.Id;
            if (ticket.Status == TicketStatus.Open) ticket.Status = TicketStatus.InProgress;
            details = $"Assigned to {agent.FullName}.";
        }
        else
        {
            ticket.AssignedToId = null;
            details = "Ticket unassigned.";
        }

        ticket.UpdatedAt = DateTime.UtcNow;
        _db.TicketActivityLogs.Add(new TicketActivityLog
        {
            TicketId = ticket.Id,
            PerformedById = performedById,
            Action = "TicketAssigned",
            Details = details
        });
        await _db.SaveChangesAsync();

        var updated = await BaseQuery().AsNoTracking().FirstAsync(t => t.Id == ticket.Id);
        return (ToDto(updated, true), null);
    }

    public async Task<(TicketDto? Ticket, string? Error)> UpdateStatusAsync(
        int ticketId, UpdateStatusRequest req, int userId, UserRole role)
    {
        var ticket = await _db.Tickets.FindAsync(ticketId);
        if (ticket is null) return (null, "Ticket not found.");
        if (role == UserRole.Employee && ticket.RequesterId != userId)
            return (null, "Access denied.");

        var oldStatus = ticket.Status;
        ticket.Status = req.Status;
        ticket.UpdatedAt = DateTime.UtcNow;
        if (!string.IsNullOrWhiteSpace(req.ResolutionSummary))
            ticket.ResolutionSummary = req.ResolutionSummary.Trim();
        if (req.Status == TicketStatus.Resolved) ticket.ResolvedAt = DateTime.UtcNow;
        if (req.Status == TicketStatus.Closed) ticket.ClosedAt = DateTime.UtcNow;

        _db.TicketActivityLogs.Add(new TicketActivityLog
        {
            TicketId = ticket.Id,
            PerformedById = userId,
            Action = "StatusChanged",
            Details = $"Status changed from {oldStatus} to {req.Status}."
        });
        await _db.SaveChangesAsync();

        var updated = await BaseQuery().AsNoTracking().FirstAsync(t => t.Id == ticket.Id);
        return (ToDto(updated, role != UserRole.Employee), null);
    }

    public async Task<(CommentDto? Comment, string? Error)> AddCommentAsync(
        int ticketId, CreateCommentRequest req, int userId, UserRole role)
    {
        var ticket = await _db.Tickets.FindAsync(ticketId);
        if (ticket is null) return (null, "Ticket not found.");
        if (role == UserRole.Employee && ticket.RequesterId != userId)
            return (null, "Access denied.");

        var author = await _db.Users.FindAsync(userId);
        if (author is null) return (null, "User not found.");

        var comment = new TicketComment
        {
            TicketId = ticketId,
            AuthorId = userId,
            Message = req.Message.Trim(),
            IsInternal = role != UserRole.Employee && req.IsInternal,
            CreatedAt = DateTime.UtcNow
        };

        ticket.UpdatedAt = DateTime.UtcNow;
        _db.TicketComments.Add(comment);
        await _db.SaveChangesAsync();

        return (new CommentDto
        {
            Id = comment.Id,
            AuthorName = author.FullName,
            AuthorRole = author.Role,
            Message = comment.Message,
            IsInternal = comment.IsInternal,
            CreatedAt = comment.CreatedAt
        }, null);
    }

    private IQueryable<Ticket> BaseQuery() => _db.Tickets
        .Include(t => t.Category)
        .Include(t => t.Department)
        .Include(t => t.Requester)
        .Include(t => t.AssignedTo)
        .Include(t => t.Comments).ThenInclude(c => c.Author)
        .Include(t => t.ActivityLogs).ThenInclude(l => l.PerformedBy);

    private static TicketDto ToDto(Ticket t, bool canSeeInternal)
    {
        var done = t.Status is TicketStatus.Resolved or TicketStatus.Closed;
        return new TicketDto
        {
            Id = t.Id,
            TicketNumber = t.TicketNumber,
            Title = t.Title,
            Description = t.Description,
            Status = t.Status,
            Priority = t.Priority,
            CategoryName = t.Category.Name,
            DepartmentName = t.Department.Name,
            RequesterName = t.Requester.FullName,
            AssignedToName = t.AssignedTo?.FullName,
            Location = t.Location,
            AssetTag = t.AssetTag,
            ResolutionSummary = t.ResolutionSummary,
            DueAt = t.DueAt,
            IsOverdue = !done && t.DueAt.HasValue && t.DueAt.Value < DateTime.UtcNow,
            CreatedAt = t.CreatedAt,
            Comments = t.Comments
                .Where(c => canSeeInternal || !c.IsInternal)
                .OrderBy(c => c.CreatedAt)
                .Select(c => new CommentDto
                {
                    Id = c.Id,
                    AuthorName = c.Author.FullName,
                    AuthorRole = c.Author.Role,
                    Message = c.Message,
                    IsInternal = c.IsInternal,
                    CreatedAt = c.CreatedAt
                }).ToList(),
            ActivityLogs = t.ActivityLogs
                .OrderByDescending(l => l.CreatedAt)
                .Select(l => new ActivityLogDto
                {
                    Id = l.Id,
                    Action = l.Action,
                    Details = l.Details,
                    PerformedByName = l.PerformedBy.FullName,
                    CreatedAt = l.CreatedAt
                }).ToList()
        };
    }
}