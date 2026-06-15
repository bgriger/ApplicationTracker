using JobTracker.Infrastructure.Data;
using JobTracker.Infrastructure.Models;
using Microsoft.EntityFrameworkCore;
using JobTracker.Infrastructure.Models;

namespace JobTracker.Infrastructure.Repositories;

public class ApplicationRepository : IApplicationRepository
{
    private readonly AppDbContext _context;

    public ApplicationRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<Application>> GetAllForUserAsync(int userId)
    {
        return await _context.Applications
            .Where(a => a.UserId == userId)
            .OrderByDescending(a => a.UpdatedAt)
            .ToListAsync();
    }

    public async Task<Application?> GetByIdForUserAsync(int id, int userId)
    {
        // Both predicates in one query — this is the IDOR guard.
        return await _context.Applications
            .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);
    }

    public async Task<Application> CreateAsync(Application application)
    {
        _context.Applications.Add(application);
        await _context.SaveChangesAsync();   // saves first, so application.Id is populated

        // log the creation event
        _context.ApplicationEvents.Add(new ApplicationEvent
        {
            ApplicationId = application.Id,
            UserId = application.UserId,
            FromStatus = null,                 // creation has no "from"
            ToStatus = application.Status,
            OccurredAt = DateTime.UtcNow
        });
        await _context.SaveChangesAsync();

        return application;
    }

    public async Task<Application?> UpdateAsync(Application application, int userId)
    {
        var existing = await _context.Applications
            .FirstOrDefaultAsync(a => a.Id == application.Id && a.UserId == userId);

        if (existing == null)
            return null;

        // capture the old status BEFORE we overwrite it
        var oldStatus = existing.Status;

        existing.Company = application.Company;
        existing.Role = application.Role;
        existing.Status = application.Status;
        existing.InterviewRound = application.InterviewRound;
        if (oldStatus != ApplicationStatus.Interview
            && application.Status == ApplicationStatus.Interview
            && existing.InterviewRound == 0)
        {
            existing.InterviewRound = 1;
        }
        existing.InterviewDate = application.InterviewDate;
        existing.DateApplied = application.DateApplied;
        existing.JobUrl = application.JobUrl;
        existing.SalaryRange = application.SalaryRange;
        existing.Location = application.Location;
        existing.Notes = application.Notes;
        existing.UpdatedAt = DateTime.UtcNow;

        // only log an event if the status actually changed
        if (oldStatus != application.Status)
        {
            _context.ApplicationEvents.Add(new ApplicationEvent
            {
                ApplicationId = existing.Id,
                UserId = userId,
                FromStatus = oldStatus,
                ToStatus = application.Status,
                OccurredAt = DateTime.UtcNow
            });
        }

        await _context.SaveChangesAsync();
        return existing;
    }

    public async Task<bool> DeleteAsync(int id, int userId)
    {
        var existing = await _context.Applications
            .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

        if (existing == null)
            return false;

        _context.Applications.Remove(existing);
        await _context.SaveChangesAsync();
        return true;
    }
    
    public async Task<List<DailyActivity>> GetDailyActivityAsync(int userId)
    {
        // group events by calendar day, count per day
        var raw = await _context.ApplicationEvents
            .Where(e => e.UserId == userId)
            .GroupBy(e => e.OccurredAt.Date)
            .Select(g => new { Day = g.Key, Count = g.Count() })
            .ToListAsync();

        return raw
            .Select(x => new DailyActivity(DateOnly.FromDateTime(x.Day), x.Count))
            .OrderBy(d => d.Date)
            .ToList();
    }

    public async Task<List<StageCount>> GetFunnelAsync(int userId)
    {
        // for each status, count DISTINCT applications that ever reached it
        var raw = await _context.ApplicationEvents
            .Where(e => e.UserId == userId)
            .GroupBy(e => e.ToStatus)
            .Select(g => new { Status = g.Key, Count = g.Select(e => e.ApplicationId).Distinct().Count() })
            .ToListAsync();

        return raw
            .Select(x => new StageCount(x.Status, x.Count))
            .ToList();
    }
}