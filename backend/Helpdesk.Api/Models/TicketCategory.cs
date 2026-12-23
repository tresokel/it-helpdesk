namespace Helpdesk.Api.Models;

public class TicketCategory
{
    public int Id {get; set;}
    public string Name {get; set;} = string.Empty;
    public string? NameId {get; set;}
    public string? Description {get; set;}
    public string? DescriptionId {get; set;}
    public int DefaultSlaHours {get; set;} = 24;
    public bool IsActive {get; set;} = true;
    public DateTime CreatedAt {get; set;} = DateTime.UtcNow;
}