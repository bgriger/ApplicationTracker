using JobTracker.Infrastructure.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace JobTracker.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Application> Applications { get; set; }
    
    public DbSet<ApplicationEvent> ApplicationEvents { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Application>(entity =>
        {
            // Store the enum as its string name ("Applied") not its int (1),
            // so the Postgres table is human-readable in pgAdmin.
            entity.Property(a => a.Status)
                .HasConversion<string>()
                .HasMaxLength(20);

            // Explicit FK to User. Cascade delete: if a user is deleted,
            // their applications go with them (no orphaned rows).
            entity.HasOne(a => a.User)
                .WithMany()
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            
            // Map the Version property to Postgres's hidden xmin system column
            // and use it as the concurrency token. "rowversion" + xmin is the
            // Npgsql convention; no real column is added to the table.
            entity.Property(a => a.Version)
                .IsRowVersion();
        });
        
        modelBuilder.Entity<ApplicationEvent>(entity =>
        {
            // store the enums as strings, same as Application.Status
            entity.Property(e => e.FromStatus).HasConversion<string>().HasMaxLength(20);
            entity.Property(e => e.ToStatus).HasConversion<string>().HasMaxLength(20);

            // FK to Application; if an application is deleted, its events go too
            entity.HasOne(e => e.Application)
                .WithMany()
                .HasForeignKey(e => e.ApplicationId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}