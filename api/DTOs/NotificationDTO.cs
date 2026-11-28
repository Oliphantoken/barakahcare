
namespace api.DTOs;

public record NotificationDTO( int Id, string Title, string Message, int ErrandId, DateTime CreatedAt, bool IsRead );
