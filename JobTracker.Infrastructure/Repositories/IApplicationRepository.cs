using JobTracker.Infrastructure.Models;

namespace JobTracker.Infrastructure.Repositories;

public interface IApplicationRepository
{

    Task<List<Application>> GetAllForUserAsync(int userId);

    Task<Application?> GetByIdForUserAsync(int id, int userId);

    Task<Application> CreateAsync(Application application);

    Task<Application?> UpdateAsync(Application application, int userId);

    Task<bool> DeleteAsync(int id, int userId);
    
    Task<List<DailyActivity>> GetDailyActivityAsync(int userId);
    
    Task<List<StageCount>> GetFunnelAsync(int userId);
}