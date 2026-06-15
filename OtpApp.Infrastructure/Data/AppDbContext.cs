using Microsoft.EntityFrameworkCore;
using OtpApp.Infrastructure.Models;using Microsoft.EntityFrameworkCore;
using OtpApp.Infrastructure.Models;

namespace OtpApp.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Application> Applications { get; set; }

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
    }
}