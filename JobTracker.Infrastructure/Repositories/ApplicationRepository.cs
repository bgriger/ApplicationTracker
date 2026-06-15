using JobTracker.Infrastructure.Data;
using JobTracker.Infrastructure.Models;
using Microsoft.EntityFrameworkCore;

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
        await _context.SaveChangesAsync();
        return application;
    }

    public async Task<Application?> UpdateAsync(Application application, int userId)
    {
        // Load the existing row scoped to this user. If it isn't theirs, bail.
        var existing = await _context.Applications
            .FirstOrDefaultAsync(a => a.Id == application.Id && a.UserId == userId);

        if (existing == null)
            return null;

        // Copy updatable fields onto the tracked entity. UserId is never copied —
        // ownership can't be reassigned through an update.
        existing.Company = application.Company;
        existing.Role = application.Role;
        existing.Status = application.Status;
        existing.DateApplied = application.DateApplied;
        existing.JobUrl = application.JobUrl;
        existing.SalaryRange = application.SalaryRange;
        existing.InterviewRound = application.InterviewRound;
        existing.Location = application.Location;
        existing.Notes = application.Notes;
        existing.UpdatedAt = DateTime.UtcNow;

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
}