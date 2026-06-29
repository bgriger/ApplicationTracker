using System.Security.Claims;

namespace JobTracker.Api.Extensions;

public static class ClaimsPrincipalExtensions
{
    
    public static int GetUserId(this ClaimsPrincipal user)
    {
        var claim = user.FindFirst(ClaimTypes.NameIdentifier);

        if (claim == null || !int.TryParse(claim.Value, out var userId))
            throw new UnauthorizedAccessException("User id claim missing or invalid.");

        return userId;
    }
    
    
    public static bool IsDemo(this ClaimsPrincipal user) =>
        user.FindFirst("isDemo")?.Value == "true";
}