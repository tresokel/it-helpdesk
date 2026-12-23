using Helpdesk.Api.Models.Enums;

namespace Helpdesk.Api.Models;

public class User
{
    public int Id {get; set;}
    public string EmployeeCode {get; set;} = string.Empty; //e.g "TSU-001
    public string FullName {get; set;} = string.Empty;
    public String Email {get; set;} = string.Empty;
    public string PasswordHash {get; set;} = string.Empty;
    public UserRole Role {get; set;} = UserRole.Employee;
    public int? DepartmentId {get; set;} 
    public Department? Department {get; set;} //navigation property (JOIN)
    public string? JobTitle {get; set;}
    public string? Phone {get; set;}
    public string? PreferredLanguage {get; set;} = "en";
    public bool IsActive {get; set;} = true;
    public DateTime CreatedAt {get; set;} = DateTime.UtcNow;
    public DateTime? LastLoginAt {get; set;}
}