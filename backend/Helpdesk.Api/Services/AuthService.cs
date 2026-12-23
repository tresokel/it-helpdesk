using Helpdesk.Api.Data;
using Helpdesk.Api.DTOs.Auth;
using Helpdesk.Api.Helpers;
using Helpdesk.Api.Models;
using Helpdesk.Api.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace Helpdesk.Api.Services;

public class AuthService
{
    private readonly AppDbContext _db;
    private readonly JwtTokenHelper _jwt;

    public AuthService(AppDbContext db, JwtTokenHelper jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    public async Task<AuthResponse?> LoginAsync(LoginRequest req)
    {
        var email = req.Email.Trim().ToLowerInvariant();
        var user = await _db.Users
            .Include(u => u.Department)
            .FirstOrDefaultAsync(u => u.Email.ToLower() == email);

        if (user is null || !user.IsActive || !PasswordHelper.Verify(req.Password, user.PasswordHash))
            return null;

        user.LastLoginAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        var (token, expiresAt) = _jwt.GenerateToken(user);
        return new AuthResponse { Token = token, ExpiresAt = expiresAt, User = ToProfile(user) };
    }

    public async Task<(AuthResponse? Result, string? Error)> RegisterAsync(RegisterRequest req)
    {
        var email = req.Email.Trim().ToLowerInvariant();
        if (await _db.Users.AnyAsync(u => u.Email.ToLower() == email))
            return (null, "Email already registered.");

        var count = await _db.Users.CountAsync();
        var user = new User
        {
            EmployeeCode = $"TSU-{100 + count + 1:D3}",
            FullName = req.FullName.Trim(),
            Email = email,
            PasswordHash = PasswordHelper.Hash(req.Password),
            Role = UserRole.Employee,
            DepartmentId = req.DepartmentId,
            JobTitle = req.JobTitle?.Trim() ?? "Staff",
            LastLoginAt = DateTime.UtcNow
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        await _db.Entry(user).Reference(u => u.Department).LoadAsync();

        var (token, expiresAt) = _jwt.GenerateToken(user);
        return (new AuthResponse { Token = token, ExpiresAt = expiresAt, User = ToProfile(user) }, null);
    }

    public async Task<UserProfileDto?> GetProfileAsync(int userId)
    {
        var user = await _db.Users.AsNoTracking()
            .Include(u => u.Department)
            .FirstOrDefaultAsync(u => u.Id == userId);

        return user is null ? null : ToProfile(user);
    }

    private static UserProfileDto ToProfile(User u) => new()
    {
        Id = u.Id,
        EmployeeCode = u.EmployeeCode,
        FullName = u.FullName,
        Email = u.Email,
        Role = u.Role,
        DepartmentId = u.DepartmentId,
        DepartmentName = u.Department?.Name,
        JobTitle = u.JobTitle
    };
}