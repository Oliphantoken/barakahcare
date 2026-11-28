using Microsoft.AspNetCore.Identity;

namespace api.Entities;

public class AppUser: IdentityUser
{
    public string? DisplayName { get; set; }
    public string? City { get; set; }
    public bool EligibilityConfirmed { get; set; }
    public bool ProfileCompleted { get; set; }
    public bool IsAvailableToHelp { get; set; }=false;
   
}
