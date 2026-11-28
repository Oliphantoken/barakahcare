using api.Utils;

namespace api.DTOs;

public record ErrandSummaryDTO(int Id, string Title, ErrandCategory Category, string Location, DateTime? DueDateAndTime,
                    RewardType RewardType, decimal? Amount, string? TradeOffer, ErrandStatus Status, string? OwnerName, bool isOwner, DateTime CreatedAt);
public record MyErrandDTO(int Id, string Title, ErrandCategory Category, string Description, string Location, DateTime? DueDateAndTime,
                    RewardType RewardType, decimal? Amount, string? TradeOffer, ErrandStatus Status, DateTime CreatedAt);
public record ErrandDTO(int Id, string Title, ErrandCategory Category, string Description, string Location, DateTime? DueDateAndTime,
                    RewardType RewardType, decimal? Amount, string? TradeOffer, ErrandStatus Status, string? OwnerName, bool IsOwner, DateTime CreatedAt);

public record CreateErrandRequestDTO(string Title, ErrandCategory Category, string Description, string Location, DateTime? DueDateAndTime,
                    RewardType RewardType, decimal? Amount, string? TradeOffer);