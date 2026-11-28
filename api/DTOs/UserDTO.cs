namespace api.DTOs;

public record UserDTO(string Id, string DisplayName, string City, string Email, bool? IsAvailableToHelp);
public record UserUpdateDetailsDTO(string? DisplayName, string? City, bool? IsAvailableToHelp);
