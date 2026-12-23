namespace Helpdesk.Api.Models;

public class Department
{
    public int Id {get; set;}
    public string Code {get; set;} = string.Empty;
    public string Name {get; set;} = string.Empty;
    public string? NameId {get; set;}
    public string? Description {get; set;}
    public string? DescriptionId {get; set;}
    public bool IsActive {get; set;} = true;
    public DateTime CreatedAt {get; set;} = DateTime.UtcNow;
}