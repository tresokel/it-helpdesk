using System.Security.Claims;
using Helpdesk.Api.DTOs.Tickets;
using Helpdesk.Api.Models.Enums;
using Helpdesk.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Helpdesk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TicketsController : ControllerBase
{
    private readonly TicketService _tickets;

    public TicketsController(TicketService tickets) => _tickets = tickets;

    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private UserRole CurrentRole => Enum.Parse<UserRole>(User.FindFirstValue(ClaimTypes.Role)!);

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] TicketStatus? status,
        [FromQuery] TicketPriority? priority,
        [FromQuery] string? search)
    {
        var list = await _tickets.GetAllAsync(CurrentUserId, CurrentRole, status, priority, search);
        return Ok(list);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var (ticket, error, code) = await _tickets.GetByIdAsync(id, CurrentUserId, CurrentRole);
        return error is not null ? StatusCode(code, new { message = error }) : Ok(ticket);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTicketRequest req)
    {
        var (ticket, error) = await _tickets.CreateAsync(req, CurrentUserId);
        return error is not null ? BadRequest(new { message = error }) : StatusCode(201, ticket);
    }

    [HttpPatch("{id:int}/assign")]
    [Authorize(Roles = "ITSupport,Admin")]
    public async Task<IActionResult> Assign(int id, [FromBody] AssignTicketRequest req)
    {
        var (ticket, error) = await _tickets.AssignAsync(id, req.AssignedToId, CurrentUserId);
        return error is not null ? BadRequest(new { message = error }) : Ok(ticket);
    }

    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateStatusRequest req)
    {
        var (ticket, error) = await _tickets.UpdateStatusAsync(id, req, CurrentUserId, CurrentRole);
        return error is not null ? BadRequest(new { message = error }) : Ok(ticket);
    }

    [HttpPost("{id:int}/comments")]
    public async Task<IActionResult> AddComment(int id, [FromBody] CreateCommentRequest req)
    {
        var (comment, error) = await _tickets.AddCommentAsync(id, req, CurrentUserId, CurrentRole);
        return error is not null ? BadRequest(new { message = error }) : StatusCode(201, comment);
    }
}