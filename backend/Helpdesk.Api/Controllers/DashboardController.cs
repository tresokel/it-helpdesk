using System.Security.Claims;
using Helpdesk.Api.Data;
using Helpdesk.Api.Models.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Helpdesk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _db;

    public DashboardController(AppDbContext db) => _db = db;

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var role = Enum.Parse<UserRole>(User.FindFirstValue(ClaimTypes.Role)!);
        var now = DateTime.UtcNow;

        var query = _db.Tickets.AsNoTracking()
            .Include(t => t.Category)
            .Include(t => t.AssignedTo)
            .AsQueryable();

        if (role == UserRole.Employee)
            query = query.Where(t => t.RequesterId == userId);

        var tickets = await query.ToListAsync();

        return Ok(new
        {
            totalTickets = tickets.Count,
            openCount = tickets.Count(t => t.Status == TicketStatus.Open),
            inProgressCount = tickets.Count(t => t.Status == TicketStatus.InProgress),
            waitingUserCount = tickets.Count(t => t.Status == TicketStatus.WaitingUser),
            resolvedCount = tickets.Count(t => t.Status == TicketStatus.Resolved),
            closedCount = tickets.Count(t => t.Status == TicketStatus.Closed),
            unassignedCount = tickets.Count(t => t.AssignedToId == null && t.Status is not (TicketStatus.Resolved or TicketStatus.Closed)),
            overdueCount = tickets.Count(t => t.DueAt < now && t.Status is not (TicketStatus.Resolved or TicketStatus.Closed)),
            byPriority = Enum.GetValues<TicketPriority>().Select(p => new
            {
                label = p.ToString(),
                count = tickets.Count(t => t.Priority == p)
            }),
            byCategory = tickets.GroupBy(t => t.Category.Name).Select(g => new
            {
                label = g.Key,
                count = g.Count()
            }),
            recentTickets = tickets.OrderByDescending(t => t.CreatedAt).Take(5).Select(t => new
            {
                t.Id,
                t.TicketNumber,
                t.Title,
                t.Status,
                t.Priority,
                categoryName = t.Category.Name,
                assignedToName = t.AssignedTo?.FullName,
                t.CreatedAt
            })
        });
    }
}