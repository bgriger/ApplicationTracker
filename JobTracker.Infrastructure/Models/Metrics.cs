namespace JobTracker.Infrastructure.Models;

// one row per day: how many status-change events happened
public record DailyActivity(DateOnly Date, int Count);

// one row per status: how many applications ever reached it
public record StageCount(ApplicationStatus Status, int Count);