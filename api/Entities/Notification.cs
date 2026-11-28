
namespace api.Entities;

/// <summary>
/// A notification about a new errand goes to users in the same city,
/// who are open to run errands.
/// </summary>
public class Notification
{
    public int Id { get; set; }
    public required string RecipientId { get; set; }
    public AppUser Recipient { get; set; } = null!;

    public required string Title { get; set; }
    public required string Message { get; set; }

    public required int ErrandId { get; set; }
    public Errand Errand { get; set; }= null!;

    public required DateTime CreatedAt { get; set; }
    public bool IsRead { get; set; }

}
