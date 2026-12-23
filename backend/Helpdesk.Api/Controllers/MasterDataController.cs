using Helpdesk.Api.Data;
using Helpdesk.Api.Helpers;
using Helpdesk.Api.Models.Enums;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Helpdesk.Api.Controllers;

[ApiController]
[Route("api/master-data")]
public class MasterDataController : ControllerBase
{
    private readonly AppDbContext _db;

    public MasterDataController(AppDbContext db) => _db = db;

    [HttpGet("company")]
    public IActionResult GetCompany()
    {
        var isId = LanguageHelper.IsIndonesian(Request);
        return Ok(new
        {
            name = "PT. Treemas Solusi Utama",
            appName = isId ? "Helpdesk IT Treemas" : "Treemas IT Helpdesk",
            ticketPrefix = "TSU",
            supportEmail = "helpdesk@treemas.com",
            officeLocation = "Villa Melati Mas, Tangerang Selatan",
            language = isId ? "id" : "en"
        });
    }

    [HttpGet("lookups")]
    public IActionResult GetLookups()
    {
        var isId = LanguageHelper.IsIndonesian(Request);
        return Ok(new
        {
            language = isId ? "id" : "en",
            statuses = Enum.GetValues<TicketStatus>()
                .Select(s => new { value = s.ToString(), label = LanguageHelper.StatusLabel(s, isId) }),
            priorities = Enum.GetValues<TicketPriority>()
                .Select(p => new { value = p.ToString(), label = LanguageHelper.PriorityLabel(p, isId) })
        });
    }

    [HttpGet("departments")]
    public async Task<IActionResult> GetDepartments()
    {
        var list = await _db.Departments.Where(d => d.IsActive).OrderBy(d => d.Name).ToListAsync();
        return Ok(list.Select(d => new
        {
            d.Id,
            d.Code,
            name = LanguageHelper.Pick(Request, d.Name, d.NameId),
            d.IsActive
        }));
    }

    [HttpGet("categories")]
    public async Task<IActionResult> GetCategories()
    {
        var list = await _db.TicketCategories.Where(c => c.IsActive).OrderBy(c => c.Name).ToListAsync();
        return Ok(list.Select(c => new
        {
            c.Id,
            name = LanguageHelper.Pick(Request, c.Name, c.NameId),
            c.DefaultSlaHours,
            c.IsActive
        }));
    }
}