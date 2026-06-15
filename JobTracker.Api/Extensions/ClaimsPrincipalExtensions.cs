using System.Security.Claims;

namespace JobTracker.Api.Extensions;

public static class ClaimsPrincipalExtensions
{
    // Pulls the logged-in user's int id out of the JWT claims.
    // Mirrors AuthController, which writes user.Id into NameIdentifier.
    public static int GetUserId(this ClaimsPrincipal user)
    {
        var claim = user.FindFirst(ClaimTypes.NameIdentifier);

        if (claim == null || !int.TryParse(claim.Value, out var userId))
            throw new UnauthorizedAccessException("User id claim missing or invalid.");

        return userId;
    }
}