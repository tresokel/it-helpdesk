using Helpdesk.Api.Data;
using Helpdesk.Api.Models.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Helpdesk.Api.Controllers;

public class UpdateUserRequest
{
    public UserRole? Role { get; set; }
    public bool? IsActive { get; set; }
    public int? DepartmentId { get; set; }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;

    public UsersController(AppDbContext db) => _db = db;

    [HttpGet("agents")]
    [Authorize(Roles = "ITSupport,Admin")]
    public async Task<IActionResult> GetAgents()
    {
        var agents = await _db.Users.AsNoTracking()
            .Where(u => u.IsActive && (u.Role == UserRole.ITSupport || u.Role == UserRole.Admin))
            .OrderBy(u => u.FullName)
            .Select(u => new { u.Id, u.EmployeeCode, u.FullName, u.Email, u.Role })
            .ToListAsync();

        return Ok(agents);
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAll()
    {
        var users = await _db.Users.AsNoTracking()
            .Include(u => u.Department)
            .OrderBy(u => u.EmployeeCode)
            .Select(u => new
            {
                u.Id,
                u.EmployeeCode,
                u.FullName,
                u.Email,
                u.Role,
                u.IsActive,
                u.JobTitle,
                departmentName = u.Department != null ? u.Department.Name : null
            })
            .ToListAsync();

        return Ok(users);
    }

    [HttpPatch("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateUser(int id, [FromBody] UpdateUserRequest req)
    {
        var user = await _db.Users.FindAsync(id);
        if (user is null) return NotFound(new { message = "User not found." });

        if (req.Role.HasValue) user.Role = req.Role.Value;
        if (req.IsActive.HasValue) user.IsActive = req.IsActive.Value;
        if (req.DepartmentId.HasValue) user.DepartmentId = req.DepartmentId.Value;

        await _db.SaveChangesAsync();
        return Ok(new { user.Id, user.FullName, user.Role, user.IsActive });
    }
}