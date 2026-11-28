using api.Data;
using api.DTOs;
using api.Utils;
using api.Entities;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;

namespace api.Endpoints;

public static class InterestEndpoints {
    static string CurrentUserID(ClaimsPrincipal user) =>
        user.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? throw new InvalidOperationException("No user ID in token.");

    public static void MapInterestEndpoints(this WebApplication app)
    {
        //POST to add new interest to an errand
        app.MapPost("/errands/{id}/interests", async (int id, ClaimsPrincipal user, AppDbContext dbContext, CreateInterestDTO ei) =>
        {
            var userId = CurrentUserID(user);
            if (string.IsNullOrEmpty(userId)) { return Results.Unauthorized(); }

            var errand = await dbContext.Errands.FindAsync(id);

            //Validate
            if (errand == null) { return Results.NotFound(new { Message="The errand was not found."}); }
            if (errand.Status != ErrandStatus.Todo) { return Results.BadRequest(new { Message="This errand is no longer open for interest."}); }
            if (errand.OwnerId == userId) { return Results.BadRequest(new { Message="You can't express interest in your own errand."}); }
            bool alreadyInterested = await dbContext.Interests.AnyAsync( i =>
                                        i.ErrandId == id && i.OwnerId == userId );
            if(alreadyInterested){ return Results.BadRequest(new { Message="You have already expressed interest in this errand."}); }

            //Create new interest
            var interest = new Interest
            {
                ErrandId = id,
                OwnerId = userId,
                CreatedAt = DateTime.UtcNow,
                Message = ei.Message,
                Status = InterestStatus.Pending
            };

            //Add to the tracker
            dbContext.Interests.Add(interest);
            //Save to db
            await dbContext.SaveChangesAsync();

            var dto = new InterestDTO(interest.Id, id, userId, interest.CreatedAt, interest.Message, interest.Status);
            return Results.Created($"/errands/{id}/interests/{dto.Id}", dto);
        }).RequireAuthorization()
        .WithSummary("Adds a new interest to an errand")
        .Produces<InterestDTO>(201)
        .ProducesProblem(400)
        .ProducesProblem(401)
        .ProducesProblem(404);

        //GET all interests for the specified errand
        app.MapGet("/errands/{id}/interests", async (int id, ClaimsPrincipal user, AppDbContext dbContext) =>
        {
            var userId = CurrentUserID(user);
            if(string.IsNullOrEmpty(userId)){ return Results.Unauthorized(); }

            //Validate
            var errand = await dbContext.Errands.AsNoTracking()
                                        .Where(e => e.Id == id)
                                        .FirstOrDefaultAsync();
            if(errand == null) { return Results.NotFound(new { Message="The errand could not be found."}); }
            if(errand.OwnerId != userId) { return Results.Forbid(); }

            //Get interests as DTOs in a list
            var interests = await dbContext.Interests.AsNoTracking()
                                        .Where( i => i.ErrandId == id )
                                        .OrderByDescending( i => i.CreatedAt)
                                        .Select( ei => new InterestSummaryDTO(ei.Id, ei.OwnerId, ei.Owner.DisplayName, ei.CreatedAt, ei.Message, ei.Status))
                                        .ToListAsync();
            
            return Results.Ok(interests);

        }).RequireAuthorization()
        .WithSummary("Gets all interests for an errand.")
        .Produces<List<InterestSummaryDTO>>(200)
        .ProducesProblem(401)
        .ProducesProblem(403)
        .ProducesProblem(404);

        //GET a user's own interest for an errand
        app.MapGet("/errands/{id}/interests/me", async (int id, ClaimsPrincipal user, AppDbContext dbContext) =>
        {
            var userId = CurrentUserID(user);
            if(string.IsNullOrEmpty(userId)) { return Results.Unauthorized(); }

            var errand = await dbContext.Errands.AsNoTracking()
                                                .Include(e => e.Interests)
                                                .FirstOrDefaultAsync(e => e.Id == id);
            if (errand == null) { return Results.NotFound( new { Message= "The errand could not be found."}); }

            var interest = errand.Interests.FirstOrDefault(i => i.OwnerId == userId);
            if (interest == null) { return Results.NotFound( new { Message = "No interest was found from you for this errand."}); }

            return Results.Ok(new MyInterestDTO(interest.Id, interest.CreatedAt, interest.Message, interest.Status ));

        }).RequireAuthorization()
        .WithSummary("Gets a user's own interest for an errand")
        .Produces<MyInterestDTO>(200)
        .ProducesProblem(401)
        .ProducesProblem(403)
        .ProducesProblem(404);

        //POST to accept an interest
        app.MapPost("/errands/{id}/interests/{interestId}/accept", async (int id, int interestId, ClaimsPrincipal user, AppDbContext dbContext) =>
        {
            //UserId authentication
            var userId = CurrentUserID(user);
            if (string.IsNullOrEmpty(userId)) { return Results.Unauthorized(); }

            //Get the errand
            var errand = await dbContext.Errands.Include(e => e.Interests)
                                                .FirstOrDefaultAsync(e => e.Id == id);

            //Validation of errand
            if (errand == null) { return Results.NotFound(new { Message="The errand was not found."}); }

            if (errand.OwnerId != userId) { return Results.Forbid(); }

            if ( errand.Status != ErrandStatus.Todo) { return Results.BadRequest(new {Message= "The errand is no longer open for interests."}); }

            //Get the interest
            var interest = errand.Interests.FirstOrDefault(i => i.Id == interestId);

            //Validation of interest
            if(interest == null) { return Results.NotFound(new { Message="The interest could not be found."}); }

            if(interest.Status != InterestStatus.Pending){ return Results.BadRequest(new { Message="This interest is not pending for acceptance anymore"}); }

            //Accept the interest!
            interest.Status = InterestStatus.Accepted;

            //Decline the other interests
            foreach(var i in errand.Interests) {
                if(i.Id != interest.Id && i.Status == InterestStatus.Pending) {
                    i.Status = InterestStatus.Declined;
                }
            }

            //Mark the errand as Matched
            errand.Status = ErrandStatus.Matched;
            //Save all changes
            await dbContext.SaveChangesAsync();   

            return Results.Ok(new {errand.Id, errand.Status, AcceptedInterestId = interest.Id, AcceptedOwnerId = interest.OwnerId});                               

        }).RequireAuthorization()
        .WithSummary("Accepts an interest and matches the errand, making it no longer open for interests.")
        .Produces(200)
        .ProducesProblem(400)
        .ProducesProblem(401)
        .ProducesProblem(403)
        .ProducesProblem(404);

        //POST to decline an interest
        app.MapPost("/errands/{id}/interests/{interestId}/decline", async (int id, int interestId, ClaimsPrincipal user, AppDbContext dbContext) =>
        {
            //UserId authentication
            var userId = CurrentUserID(user);
            if (string.IsNullOrEmpty(userId)) { return Results.Unauthorized(); }

            //Get the errand
            var errand = await dbContext.Errands.Include(e => e.Interests)
                                                .FirstOrDefaultAsync(e => e.Id == id);

            //Validation of errand
            if (errand == null) { return Results.NotFound(new { Message="The errand was not found."}); }
            //Verify user
            if (errand.OwnerId != userId) { return Results.Forbid(); }

            //Get the interest
            var interest = errand.Interests.FirstOrDefault(i => i.Id == interestId && i.ErrandId == id);

            //Validation of interest
            if(interest == null) { return Results.NotFound(new { Message="The interest could not be found."}); }
            //Validate status
            if(interest.Status != InterestStatus.Pending){ return Results.BadRequest(new { Message="This interest is not pending for acceptance anymore"}); }

            //Decline the interest!
            interest.Status = InterestStatus.Declined;

            //Save all changes
            await dbContext.SaveChangesAsync();   

            return Results.Ok();
        }).RequireAuthorization()
        .WithSummary("Declines an interest to an errand.")
        .Produces(200)
        .ProducesProblem(400)
        .ProducesProblem(401)
        .ProducesProblem(403)
        .ProducesProblem(404);

    }

}
