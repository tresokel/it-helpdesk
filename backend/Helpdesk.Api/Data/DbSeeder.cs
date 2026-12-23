using Helpdesk.Api.Helpers;
using Helpdesk.Api.Models;
using Helpdesk.Api.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace Helpdesk.Api.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        if (await db.Departments.AnyAsync()) return;

        // 1. PT. Treemas Solusi Utama Departments
        var departments = new List<Department>
        {
            new() { Code = "IT-INFRA", Name = "IT Infrastructure & Support", NameId = "Infrastruktur & Dukungan IT" },
            new() { Code = "DEV-APP", Name = "Custom Software Development", NameId = "Pengembangan Perangkat Lunak" },
            new() { Code = "AS400-CORE", Name = "AS/400 & Core Banking", NameId = "AS/400 & Core Banking" },
            new() { Code = "PS-OUTS", Name = "IT Outsourcing & Consulting", NameId = "Outsourcing & Konsultan IT" },
            new() { Code = "HR-GA", Name = "HR & General Affairs", NameId = "SDM & Umum" }
        };
        db.Departments.AddRange(departments);
        await db.SaveChangesAsync();

        // 2. Ticket Categories
        var categories = new List<TicketCategory>
        {
            new() { Name = "Hardware & Workstation", NameId = "Perangkat Keras", DefaultSlaHours = 24 },
            new() { Name = "Network & VPN", NameId = "Jaringan & VPN", DefaultSlaHours = 8 },
            new() { Name = "Software & Dev Tools", NameId = "Perangkat Lunak", DefaultSlaHours = 24 },
            new() { Name = "Email & Account Access", NameId = "Email & Akses Akun", DefaultSlaHours = 8 },
            new() { Name = "Server & Environment", NameId = "Server & Lingkungan", DefaultSlaHours = 4 }
        };
        db.TicketCategories.AddRange(categories);
        await db.SaveChangesAsync();

        // 3. Starter Demo Users (password for all: Treemas123!)
        var hash = PasswordHelper.Hash("Treemas123!");
        var users = new List<User>
        {
            new() { EmployeeCode = "TSU-001", FullName = "Hendra Wijaya", Email = "admin@treemas.com", PasswordHash = hash, Role = UserRole.Admin, DepartmentId = departments[0].Id, JobTitle = "IT Operations Manager" },
            new() { EmployeeCode = "TSU-002", FullName = "Rizky Pratama", Email = "it.support@treemas.com", PasswordHash = hash, Role = UserRole.ITSupport, DepartmentId = departments[0].Id, JobTitle = "IT Support Engineer" },
            new() { EmployeeCode = "TSU-101", FullName = "Budi Santoso", Email = "budi.santoso@treemas.com", PasswordHash = hash, Role = UserRole.Employee, DepartmentId = departments[1].Id, JobTitle = ".NET Developer" }
        };
        db.Users.AddRange(users);
        await db.SaveChangesAsync();
    }
}