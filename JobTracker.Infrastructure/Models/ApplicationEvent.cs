namespace JobTracker.Infrastructure.Models;

public class ApplicationEvent
{
    public int Id { get; set; }

    // which application this event belongs to
    public int ApplicationId { get; set; }
    public Application? Application { get; set; }

    // denormalized owner — lets metrics queries scope by user
    // without joining through Application every time
    public int UserId { get; set; }

    // the transition. FromStatus is null for the creation event.
    public ApplicationStatus? FromStatus { get; set; }
    public ApplicationStatus ToStatus { get; set; }

    // when this event was logged (always "now")
    public DateTime OccurredAt { get; set; } = DateTime.UtcNow;
}