using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using JobTracker.Api.Extensions;
using JobTracker.Infrastructure.Repositories;

namespace JobTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MetricsController : ControllerBase
{
    private readonly IApplicationRepository _repository;

    public MetricsController(IApplicationRepository repository)
    {
        _repository = repository;
    }

    // GET /api/metrics/activity — daily event counts for the heatmap
    [HttpGet("activity")]
    public async Task<IActionResult> GetActivity()
    {
        var userId = User.GetUserId();
        var data = await _repository.GetDailyActivityAsync(userId);
        return Ok(data);
    }

    // GET /api/metrics/funnel — applications-reached-per-stage for the funnel
    [HttpGet("funnel")]
    public async Task<IActionResult> GetFunnel()
    {
        var userId = User.GetUserId();
        var data = await _repository.GetFunnelAsync(userId);
        return Ok(data);
    }
}