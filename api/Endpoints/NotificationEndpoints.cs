using System.Security.Claims;
using api.Data;
using api.DTOs;
using Microsoft.EntityFrameworkCore;

namespace api.Endpoints;

public static class NotificationEndpoints
{

    static string CurrentUserID(ClaimsPrincipal user) =>
        user.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? throw new InvalidOperationException("No user ID in token.");

    //GET all notifications
    public static void MapNotificationEndpoints(this WebApplication app)
    {
        app.MapGet("/notifications", async (ClaimsPrincipal user, AppDbContext dbContext) =>
        {
            var userId = CurrentUserID(user);
            if (string.IsNullOrEmpty(userId)) { return Results.Unauthorized(); }

            var notifs = await dbContext.Notifications.AsNoTracking()
                                                    .Where(n => n.RecipientId == userId)
                                                    .OrderByDescending(o => o.CreatedAt)
                                                    .Select(notif => new NotificationDTO(
                                                        notif.Id, notif.Title, notif.Message,
                                                        notif.ErrandId, notif.CreatedAt, notif.IsRead))
                                                    .ToListAsync();

            return Results.Ok(notifs);
        }).RequireAuthorization()
        .WithSummary("Gets all notifications for the current user.")
        .Produces<NotificationDTO>(200)
        .ProducesProblem(401);

        app.MapPost("/notifications/{id}/read", async (int id, ClaimsPrincipal user, AppDbContext dbContext) =>
        {
            var userId = CurrentUserID(user);
            if (string.IsNullOrEmpty(userId)) { return Results.Unauthorized(); }

            var notif = await dbContext.Notifications.Where(n => n.Id == id && n.RecipientId == userId)
                                                     .FirstOrDefaultAsync();
            //Validation
            if(notif == null) { return Results.NotFound(new { Message = "The notification was not found."}); }

            notif.IsRead = true;
            await dbContext.SaveChangesAsync();

            return Results.Ok(new {IsRead=notif.IsRead});

        }).RequireAuthorization()
        .WithSummary("Marks a notification as read.")
        .Produces(200)
        .ProducesProblem(401)
        .ProducesProblem(404);

    }
}
