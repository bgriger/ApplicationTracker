using JobTracker.Api.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using JobTracker.Api.Extensions;
using JobTracker.Infrastructure.Models;
using JobTracker.Infrastructure.Repositories;

namespace JobTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize] // every endpoint here requires a valid JWT. No anonymous access.
public class ApplicationsController : ControllerBase
{
    private readonly IApplicationRepository _repository;

    public ApplicationsController(IApplicationRepository repository)
    {
        _repository = repository;
    }

    // GET /api/applications  — all of the current user's applications
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var userId = User.GetUserId();
        var apps = await _repository.GetAllForUserAsync(userId);
        return Ok(apps.Select(ToResponse));
    }

    // GET /api/applications/5  — one application, only if it's yours
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var userId = User.GetUserId();
        var app = await _repository.GetByIdForUserAsync(id, userId);

        if (app == null)
            return NotFound(); // not yours OR doesn't exist — same response

        return Ok(ToResponse(app));
    }

    // POST /api/applications  — create, ownership stamped from the token
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateApplicationRequest request)
    {
        if (User.IsDemo())
            return StatusCode(403, "Saving is disabled in the demo account.");
        
        var userId = User.GetUserId();

        var app = new Application
        {
            UserId = userId, // server-controlled — never from the client body
            Company = request.Company,
            Role = request.Role,
            Status = request.Status,
            InterviewRound = request.InterviewRound,
            DateApplied = request.DateApplied,
            JobUrl = request.JobUrl,
            SalaryRange = request.SalaryRange,
            Location = request.Location,
            Notes = request.Notes
        };

        var created = await _repository.CreateAsync(app);

        return CreatedAtAction(
            nameof(GetById),
            new { id = created.Id },
            ToResponse(created));
    }

    // PUT /api/applications/5  — update, only if it's yours
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateApplicationRequest request)
    {
        if (User.IsDemo())
            return StatusCode(403, "Saving is disabled in the demo account.");
        
        var userId = User.GetUserId();

        var app = new Application
        {
            Id = id, // id from the URL, not the body
            Company = request.Company,
            Role = request.Role,
            Status = request.Status,
            InterviewRound = request.InterviewRound,
            DateApplied = request.DateApplied,
            InterviewDate = request.InterviewDate,
            JobUrl = request.JobUrl,
            SalaryRange = request.SalaryRange,
            Location = request.Location,
            Notes = request.Notes
        };

        try
        {
            var updated = await _repository.UpdateAsync(app, userId);

            if (updated == null)
                return NotFound(); // not yours or doesn't exist

            return Ok(ToResponse(updated));
        }
        catch (DbUpdateConcurrencyException)
        {
            // The xmin token didn't match — someone changed the row first.
            return Conflict("This application was modified by another request.");
        }
    }

    // DELETE /api/applications/5  — delete, only if it's yours
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        if (User.IsDemo())
            return StatusCode(403, "Saving is disabled in the demo account.");
        var userId = User.GetUserId();
        var deleted = await _repository.DeleteAsync(id, userId);

        if (!deleted)
            return NotFound();

        return NoContent();
    }

    // Maps the entity to the response DTO. Centralized so every endpoint
    // exposes the same controlled shape (no UserId, no Version leaked).
    private static ApplicationResponse ToResponse(Application a) => new(
        a.Id,
        a.Company,
        a.Role,
        a.Status,
        a.InterviewRound,
        a.InterviewDate,
        a.DateApplied,
        a.JobUrl,
        a.SalaryRange,
        a.Location,
        a.Notes,
        a.CreatedAt,
        a.UpdatedAt);
}