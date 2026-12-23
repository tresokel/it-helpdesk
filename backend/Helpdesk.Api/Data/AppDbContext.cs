using Helpdesk.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Helpdesk.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base (options) { }

    public DbSet<Department> Departments => Set<Department>();
    public DbSet<TicketCategory> TicketCategories => Set<TicketCategory>();
    public DbSet<User> Users => Set <User>();
    public DbSet<Ticket> Tickets => Set<Ticket>();
    public DbSet<TicketComment> TicketComments => Set<TicketComment>();
    public DbSet<TicketActivityLog> TicketActivityLogs => Set<TicketActivityLog>();

   protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Department>(e =>
        {
            e.ToTable("Departments");
            e.HasIndex(d => d.Code).IsUnique();
        });

        modelBuilder.Entity<TicketCategory>(e =>
        {
            e.ToTable("Ticket_Categories");
            e.HasIndex(tc => tc.Name).IsUnique();
        });

        modelBuilder.Entity<User>(e =>
        {
            e.ToTable("Users");
            e.HasIndex(u => u.Email).IsUnique();
            e.HasIndex(u => u.EmployeeCode).IsUnique();
            e.Property(u => u.Role).HasConversion<int>(); //store enum as int in the database
        });
        modelBuilder.Entity<Ticket>(e =>
{
    e.ToTable("tickets");
    e.HasIndex(t => t.TicketNumber).IsUnique();
    e.Property(t => t.Status).HasConversion<string>();
    e.Property(t => t.Priority).HasConversion<string>();

    // Because Ticket points to User twice, tell EF Core which FK is which:
    e.HasOne(t => t.Requester)
        .WithMany()
        .HasForeignKey(t => t.RequesterId)
        .OnDelete(DeleteBehavior.Restrict);

    e.HasOne(t => t.AssignedTo)
        .WithMany()
        .HasForeignKey(t => t.AssignedToId)
        .OnDelete(DeleteBehavior.SetNull);
    });

    modelBuilder.Entity<TicketComment>(e =>
    {
        e.ToTable("ticket_comments");
        e.HasOne(c => c.Ticket)
            .WithMany(t => t.Comments)
            .HasForeignKey(c => c.TicketId)
            .OnDelete(DeleteBehavior.Cascade);
    });

    modelBuilder.Entity<TicketActivityLog>(e =>
    {
        e.ToTable("ticket_activity_logs");
        e.HasOne(l => l.Ticket)
            .WithMany(t => t.ActivityLogs)
            .HasForeignKey(l => l.TicketId)
            .OnDelete(DeleteBehavior.Cascade);
    });
    }
}