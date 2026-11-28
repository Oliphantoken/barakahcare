using api.Utils;

namespace api.Entities;

public class Errand
{
    public int Id {get; set;}
    public required string Title { get; set; }
    public required ErrandCategory Category { get; set; }
    public required string Description { get; set; }
    public required string Location {get; set; }
    public DateTime? DueDateAndTime { get; set; }
    public RewardType RewardType { get; set; }
    public decimal? Amount { get; set; }
    public string? TradeOffer { get; set; }
    public ErrandStatus Status { get; set; }
    public required string OwnerId { get; set; }
    public AppUser Owner { get; set; } = null!;
    public required DateTime CreatedAt { get; set; }
    public List<Interest> Interests { get; set; }=[];

}
