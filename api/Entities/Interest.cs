using api.Utils;

namespace api.Entities;

public class Interest
{
    public int Id { get; set; }
    public required int ErrandId { get; set; }
    public Errand Errand { get; set; }=null!;
    public required string OwnerId { get; set; }
    public AppUser Owner { get; set; } = null!;
    public required DateTime CreatedAt { get; set; }
    public string? Message { get; set; }
    public InterestStatus Status { get; set; }

}
