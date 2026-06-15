namespace JobTracker.Infrastructure.Models;

public class Application
{
    public int Id { get; set; }

    // The owning user. This is the authorization anchor — every query filters on it.
    public int UserId { get; set; }
    public User? User { get; set; }   // navigation property (optional to load)

    public string Company { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public ApplicationStatus Status { get; set; } = ApplicationStatus.Applied;
    
    public int InterviewRound { get; set; }
    
    public DateTime? InterviewDate { get; set; }

    public DateOnly? DateApplied { get; set; }
    public string? JobUrl { get; set; }
    public string? SalaryRange { get; set; }
    public string? Location { get; set; }
    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    
    public uint Version { get; set; }
}