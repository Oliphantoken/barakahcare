using System.Security.Claims;
using api.Data;
using api.DTOs;
using api.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace api.Endpoints;

public static class AuthEndpoints
{
    static string CurrentUserID(ClaimsPrincipal user) =>
        user.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? throw new InvalidOperationException("No user ID in token.");

    public static void MapAuthEndpoints(this WebApplication app)
    {
        //Health check
         app.MapGet("/health", async (AppDbContext dbContext) =>
        {
            var canConnect = await dbContext.Database.CanConnectAsync();
            return Results.Ok(
                new
                {
                    status = canConnect ? "healthy" : "degraded",
                    database = canConnect ? "connected" : "unavailable",
                    timestamp = DateTime.UtcNow
                }
            );
        });

        //PATCH DisplayName, City, IsAvailableToHelp
        app.MapPatch("/me/profile", async (ClaimsPrincipal user, AppDbContext dbContext, UserUpdateDetailsDTO newUser) =>
        {
            var userId = CurrentUserID(user);
            if (string.IsNullOrEmpty(userId)) { return Results.Unauthorized(); }
            
            var currentUser = await dbContext.Users.FirstOrDefaultAsync( u => u.Id == userId);
            if(currentUser == null) { return Results.NotFound(new { Message = "User not found." }); }

            if(!string.IsNullOrWhiteSpace(newUser.DisplayName)){ currentUser.DisplayName = newUser.DisplayName.Trim(); }
            if(!string.IsNullOrWhiteSpace(newUser.City)){ currentUser.City = newUser.City.Trim(); }
            if(newUser.IsAvailableToHelp != null) { currentUser.IsAvailableToHelp = (bool)newUser.IsAvailableToHelp; }

            await dbContext.SaveChangesAsync();

            return Results.Ok(new UserDTO(currentUser.Id, currentUser.DisplayName!, currentUser.City!, currentUser.Email!, currentUser.IsAvailableToHelp));


        }).RequireAuthorization()
        .WithSummary("Updates the current user's display name, city, or availability to help.")
        .Produces<UserDTO>(200)
        .ProducesProblem(401)
        .ProducesProblem(404);

        //GET /me: identify the app user
        app.MapGet("/me", async (ClaimsPrincipal user, UserManager<AppUser> userMan) =>
        {
            var userID = user.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userID == null) return Results.Unauthorized();

            var appUser = await userMan.FindByIdAsync(userID);
            if (appUser == null) return Results.Unauthorized();

            return Results.Ok(new UserDTO(appUser.Id, appUser.DisplayName!, appUser.City!, appUser.Email!, appUser.IsAvailableToHelp));

        }).RequireAuthorization()
        .Produces<UserDTO>(200)
        .ProducesProblem(401);

        //POST Logout
        //app.MapPost("/logout", async (SignInManager<AppUser> signMan, [FromBody] object empty) =>
        app.MapPost("/logout", async (SignInManager<AppUser> signMan) =>
        {
            await signMan.SignOutAsync();
            return Results.Ok(new { message = "Bye bye!" });
        });

        /* EXPERIMENTAL CODE, DON'T USE YET
        app.MapPost("/auth/register", async (UserManager<AppUser> userManager, RegisterDTO request) =>
        {
            var user = new AppUser {
                DisplayName = request.DisplayName,
                City = request.City,
                UserName = request.Email,
                Email = request.Email
            };

            var result = await userManager.CreateAsync(user, request.Password);

            if (!result.Succeeded) { return Results.BadRequest(result.Errors); }

            return Results.Created($"/me", new { user.Id, user.Email, user.DisplayName, user.City });
        }); */
    }

}
