using JobTracker.Infrastructure.Data;
using JobTracker.Infrastructure.Models;  

public static class DemoSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        // already seeded? bail.
        if (db.Users.Any(u => u.IsDemo)) return;

        var demo = new User
        {
            Email = "demo@jobtracker.app",
            OtpSecret = "UNUSED",   // demo never uses TOTP
            IsVerified = true,
            IsDemo = true
        };
        db.Users.Add(demo);
        await db.SaveChangesAsync();   // need the generated Id

        var now = DateTime.UtcNow;
        var apps = new List<Application>
        {
            new() { UserId = demo.Id, Company = "Stripe",    Role = "Backend Engineer",  Status = ApplicationStatus.Interview,   InterviewRound = 2, InterviewDate = now.AddDays(2), DateApplied = DateOnly.FromDateTime(now.AddDays(-20)), SalaryRange = "$150k-180k", Location = "Remote",        CreatedAt = now.AddDays(-20), UpdatedAt = now.AddDays(-3) },
            new() { UserId = demo.Id, Company = "Datadog",   Role = "Full Stack Dev",    Status = ApplicationStatus.PhoneScreen, InterviewRound = 0, DateApplied = DateOnly.FromDateTime(now.AddDays(-14)), SalaryRange = "$140k-160k", Location = "New York, NY",  CreatedAt = now.AddDays(-14), UpdatedAt = now.AddDays(-5) },
            new() { UserId = demo.Id, Company = "Linear",    Role = "Frontend Engineer", Status = ApplicationStatus.Offer,        InterviewRound = 3, DateApplied = DateOnly.FromDateTime(now.AddDays(-30)), SalaryRange = "$130k-150k", Location = "Remote",        CreatedAt = now.AddDays(-30), UpdatedAt = now.AddDays(-1) },
            new() { UserId = demo.Id, Company = "Notion",    Role = ".NET Developer",    Status = ApplicationStatus.Applied,      InterviewRound = 0, DateApplied = DateOnly.FromDateTime(now.AddDays(-3)),  SalaryRange = "$145k-170k", Location = "San Francisco", CreatedAt = now.AddDays(-3),  UpdatedAt = now.AddDays(-3) },
            new() { UserId = demo.Id, Company = "Vercel",    Role = "Platform Engineer", Status = ApplicationStatus.Rejected,     InterviewRound = 1, DateApplied = DateOnly.FromDateTime(now.AddDays(-25)), SalaryRange = "$150k-175k", Location = "Remote",        CreatedAt = now.AddDays(-25), UpdatedAt = now.AddDays(-10) },
            new() { UserId = demo.Id, Company = "Figma",     Role = "Software Engineer", Status = ApplicationStatus.Accepted,     InterviewRound = 4, DateApplied = DateOnly.FromDateTime(now.AddDays(-40)), SalaryRange = "$160k-190k", Location = "New York, NY",  CreatedAt = now.AddDays(-40), UpdatedAt = now.AddDays(-2) },
            new() { UserId = demo.Id, Company = "Cloudflare",Role = "Backend Engineer",  Status = ApplicationStatus.Applied,      InterviewRound = 0, DateApplied = DateOnly.FromDateTime(now.AddDays(-1)),  SalaryRange = "$135k-160k", Location = "Remote",        CreatedAt = now.AddDays(-1),  UpdatedAt = now.AddDays(-1) },
            new() { UserId = demo.Id, Company = "Supabase",  Role = "Full Stack Dev",    Status = ApplicationStatus.Interview,    InterviewRound = 1, InterviewDate = now.AddDays(5), DateApplied = DateOnly.FromDateTime(now.AddDays(-10)), SalaryRange = "$120k-150k", Location = "Remote",        CreatedAt = now.AddDays(-10), UpdatedAt = now.AddDays(-4) },
        };
        db.Applications.AddRange(apps);
        await db.SaveChangesAsync();
        
        var events = new List<ApplicationEvent>();

// helper: add the progression of events for an app up to its current status
        void AddProgression(Application app)
        {
            // the ordered pipeline each app passes through
            var pipeline = new[]
            {
                ApplicationStatus.Applied,
                ApplicationStatus.PhoneScreen,
                ApplicationStatus.Interview,
                ApplicationStatus.Offer,
                ApplicationStatus.Accepted
            };

            // Rejected is a terminal branch — handle separately
            var targetIndex = app.Status == ApplicationStatus.Rejected
                ? Array.IndexOf(pipeline, ApplicationStatus.Interview) // assume rejected after some progress
                : Array.IndexOf(pipeline, app.Status);

            if (targetIndex < 0) targetIndex = 0;

            ApplicationStatus? from = null;
            // spread the events out between the app's created date and updated date
            var span = (app.UpdatedAt - app.CreatedAt).TotalDays;
            var steps = targetIndex + 1;

            for (int i = 0; i <= targetIndex; i++)
            {
                var occurred = app.CreatedAt.AddDays(steps > 1 ? (span * i / targetIndex) : 0);
                events.Add(new ApplicationEvent
                {
                    ApplicationId = app.Id,
                    UserId = app.UserId,
                    FromStatus = from,
                    ToStatus = pipeline[i],
                    OccurredAt = occurred
                });
                from = pipeline[i];
            }

            // if the app ended Rejected, add a final event into Rejected
            if (app.Status == ApplicationStatus.Rejected)
            {
                events.Add(new ApplicationEvent
                {
                    ApplicationId = app.Id,
                    UserId = app.UserId,
                    FromStatus = from,
                    ToStatus = ApplicationStatus.Rejected,
                    OccurredAt = app.UpdatedAt
                });
            }
        }

        foreach (var app in apps)
            AddProgression(app);

        db.ApplicationEvents.AddRange(events);
        await db.SaveChangesAsync();
    }
}