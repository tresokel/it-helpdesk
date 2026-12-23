using Helpdesk.Api.Data;
using Microsoft.AspNetCore.Mvc;

namespace Helpdesk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly AppDbContext _db;

    public HealthController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> Check()
    {
        var connected = await _db.Database.CanConnectAsync();

        return Ok(new
        {
            status = connected ? "Healthy" : "Degraded",
            database = connected ? "Connected (PostgreSQL)" : "Disconnected",
            company = "PT. Treemas Solusi Utama",
            timeUtc = DateTime.UtcNow
        });
    }
}