using api.Data;
using api.DTOs;
using api.Utils;
using api.Entities;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using api.Services;

namespace api.Endpoints;

public static class ErrandEndpoints {
    static string CurrentUserID(ClaimsPrincipal user) => user.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? throw new InvalidOperationException("No user ID in token.");

    public static void MapErrandEndpoints(this WebApplication app)
    {

        //POST new errand
        app.MapPost("/errands", async (ClaimsPrincipal user, NotificationService noteService, CreateErrandRequestDTO newErrand, AppDbContext dbContext) =>
        {
            //Get user ID and verify
            var userID = CurrentUserID(user);
            if (string.IsNullOrEmpty(userID)) return Results.Unauthorized();

            //Validate strings
            if (string.IsNullOrEmpty(newErrand.Title) || string.IsNullOrEmpty(newErrand.Description) || string.IsNullOrEmpty(newErrand.Location))
            {
                return Results.BadRequest(new { message = "Title, description and location are required." });
            }
            //Validate payment amount
            if (newErrand.RewardType == RewardType.Paid && (newErrand.Amount is null || newErrand.Amount <= 0))
            {
                return Results.BadRequest(new { message = "Paid errands must include an amount that is greater than zero." });
            }
            //Validate trade offer
            if (newErrand.RewardType == RewardType.Trading && string.IsNullOrEmpty(newErrand.TradeOffer))
            {
                return Results.BadRequest(new { message = "A trade request must include a description of what to trade as a reward." });
            }
            //Validate volunteer offer
            if (newErrand.RewardType == RewardType.Volunteering && newErrand.Amount != null)
            {
                return Results.BadRequest(new { message = "Volunteer errands cannot include an amount." });
            }
            //Validate category
            if (!Enum.IsDefined(typeof(ErrandCategory), newErrand.Category) || newErrand.Category == ErrandCategory.SelectCategory)
            {
                return Results.BadRequest(new { message = "A valid errand category is required." });
            }
            //Validate due date and time
            if (newErrand.DueDateAndTime < DateTime.UtcNow)
            {
                return Results.BadRequest(new { message = "The date and time must be in the future." });
            }

            //Create a new Errand entity
            var errand = new Errand {
                OwnerId = userID,
                Title = newErrand.Title,
                Category = newErrand.Category,
                Description = newErrand.Description,
                Location = newErrand.Location,
                DueDateAndTime = newErrand.DueDateAndTime,
                RewardType = newErrand.RewardType,
                Amount = newErrand.Amount,
                TradeOffer = newErrand.TradeOffer,
                Status = ErrandStatus.Todo,
                CreatedAt = DateTime.UtcNow
            };

            //Add entity to the DB list
            dbContext.Errands.Add(errand);
            //Save changes
            await dbContext.SaveChangesAsync();

            //Send notifications to nearby users
            await noteService.CreateErrandNotificationAsync(errand, userID);
            await dbContext.SaveChangesAsync();

            //Create a response DTO
            var dto = new MyErrandDTO(errand.Id, errand.Title, errand.Category, errand.Description, errand.Location, errand.DueDateAndTime,
                            errand.RewardType, errand.Amount, errand.TradeOffer, ErrandStatus.Todo, errand.CreatedAt);

            //Return route with new errand info
            return Results.Created($"errands/{errand.Id}", dto);

        }).RequireAuthorization()
        .WithSummary("Create a new errand")
        .Produces<MyErrandDTO>(201)
        .ProducesProblem(400)
        .ProducesProblem(401);

        //GET all errands
        app.MapGet("/errands", async (bool? isMine, ClaimsPrincipal user, AppDbContext dbContext) =>
        {
            //Varify user
            var userID = CurrentUserID(user);
            if (string.IsNullOrEmpty(userID)) { return Results.Unauthorized(); }

            //Get list from DB
            var errandList = await dbContext.Errands.AsNoTracking()
                    .Where( e => isMine==true? e.OwnerId == userID
                            : e.Status != ErrandStatus.Cancelled && e.Status != ErrandStatus.Completed)
                    .OrderByDescending(e => e.CreatedAt)
                    .Select(errand => new ErrandSummaryDTO(errand.Id, errand.Title, errand.Category, errand.Location, errand.DueDateAndTime,
                            errand.RewardType, errand.Amount, errand.TradeOffer, errand.Status, errand.Owner.DisplayName, errand.OwnerId == userID, errand.CreatedAt))
                    .ToListAsync();

            return Results.Ok(errandList);
        }).RequireAuthorization()
        .WithSummary("Get a list of all errands")
        .Produces<List<ErrandSummaryDTO>>(200)
        .ProducesProblem(401);

        //GET errands/id
        app.MapGet("errands/{id}", async (int id, bool? isMine, ClaimsPrincipal user, AppDbContext dbContext) =>
        {
            var userID = CurrentUserID(user);
            if (string.IsNullOrEmpty(userID)) { return Results.Unauthorized(); }

            var errand = await dbContext.Errands.AsNoTracking()
                             .Where((e) => isMine==true? e.OwnerId == userID && e.Id == id: e.Id == id)
                             .Select(errand => new ErrandDTO(errand.Id, errand.Title, errand.Category, errand.Description, errand.Location,
                             errand.DueDateAndTime, errand.RewardType, errand.Amount, errand.TradeOffer, errand.Status, errand.Owner.DisplayName, errand.OwnerId == userID, errand.CreatedAt))
                             .FirstOrDefaultAsync();

            return errand == null ? Results.NotFound() : Results.Ok(errand);
        }).RequireAuthorization()
        .WithSummary("Get an errand by id")
        .Produces<ErrandDTO>(200)
        .ProducesProblem(401)
        .ProducesProblem(404);

        //POST to mark an errand as Completed
        app.MapPost("/errands/{id}/complete", async (int id, ClaimsPrincipal user, AppDbContext dbContext) =>
        {
            var userId = CurrentUserID(user);
            if(string.IsNullOrEmpty(userId)) { return Results.Unauthorized(); }

            var errand = await dbContext.Errands.FirstOrDefaultAsync(e => e.Id == id);
            if (errand == null) { return Results.NotFound( new { Message = "The errand could not be found."}); }

            if (errand.OwnerId != userId) { return Results.Forbid(); }

            if(errand.Status != ErrandStatus.Matched) { return Results.BadRequest( new { Message = "Only matched errands can be completed."}); }

            errand.Status = ErrandStatus.Completed;

            await dbContext.SaveChangesAsync();

            return Results.Ok( new { Message = "Errand marked as complete."});
        }).RequireAuthorization()
        .WithSummary("Marks a user's errand as Completed")
        .Produces(200)
        .ProducesProblem(400)
        .ProducesProblem(401)
        .ProducesProblem(403)
        .ProducesProblem(404);

    }

}
