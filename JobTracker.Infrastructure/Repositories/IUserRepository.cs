using JobTracker.Infrastructure.Models;

namespace JobTracker.Infrastructure.Repositories;

public interface IUserRepository
{
    Task<User?> GetByEmailAsync(string email);
    Task<User> CreateAsync(User user);
    Task UpdateAsync(User user);
    
    Task<User?> GetDemoUserAsync();
}