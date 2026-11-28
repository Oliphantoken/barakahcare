using api.Data;
using api.Entities;
using Microsoft.EntityFrameworkCore;

namespace api.Services;

public class NotificationService
{
    private readonly AppDbContext _dbContext;

    public NotificationService(AppDbContext dbContext) {
        _dbContext = dbContext;
    }

    public async Task CreateErrandNotificationAsync(Errand errand, string ownerId)
    {
        if (string.IsNullOrWhiteSpace(errand.Location)){ return; }

        //Find matching users
        var nearbyUsers = await _dbContext.Users.Where( u => u.Id != ownerId
                                                    && u.IsAvailableToHelp == true
                                                    && u.City != null
                                                    && u.City.ToLower() == errand.Location.ToLower())
                                                .ToListAsync();

        foreach(var user in nearbyUsers)
        {
            _dbContext.Notifications.Add(new Notification
            {
               RecipientId = user.Id,
               Title = "New errand near you!",
               Message = $"A new {errand.Category} errand is available in {errand.Location}.",
               ErrandId = errand.Id,
               CreatedAt = DateTime.UtcNow,
               IsRead = false
            });
        }
            
    }

}
