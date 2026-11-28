
using api.Utils;

namespace api.DTOs;

public record InterestDTO(int Id, int ErrandId, string OwnerId, DateTime CreatedAt, string? Message, InterestStatus Status);
public record MyInterestDTO(int Id, DateTime CreatedAt, string? Message, InterestStatus Status);
public record InterestSummaryDTO(int Id, string OwnerId, string? OwnerName, DateTime CreatedAt, string? Message, InterestStatus Status);
public record CreateInterestDTO(string? Message);