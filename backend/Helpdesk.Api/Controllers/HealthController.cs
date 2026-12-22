using Microsoft.AspNetCore.Mvc;

namespace Helpdesk.Api.Controllers;

[ApiController] //enables automatic JSON binding and validation
[Route("api/[controller]")] //"[controller]" turns HealthController -> /api/health
public class HealthController : ControllerBase
{
    [HttpGet] //responds to GET /api/health
    public IActionResult Check()
    {
        return Ok(new
        {
            status = "Healthy",
            company = "PT. Treemas Solusi Utama",
            timeUtc = DateTime.UtcNow
        });
    }
}