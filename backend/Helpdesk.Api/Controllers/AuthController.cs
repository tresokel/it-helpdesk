using System.Security.Claims;
using Helpdesk.Api.DTOs.Auth;
using Helpdesk.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Helpdesk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _auth;

    public AuthController(AuthService auth) => _auth = auth;

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        var res = await _auth.LoginAsync(req);
        if (res is null) return Unauthorized(new { message = "Invalid email or password." });
        return Ok(res);
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req)
    {
        var (res, error) = await _auth.RegisterAsync(req);
        if (error is not null) return Conflict(new { message = error });
        return StatusCode(201, res);
    }

    [HttpGet("me")]
    [Authorize] // <-- Requires a valid JWT token!
    public async Task<IActionResult> Me()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var profile = await _auth.GetProfileAsync(userId);
        return profile is null ? NotFound() : Ok(profile);
    }
}