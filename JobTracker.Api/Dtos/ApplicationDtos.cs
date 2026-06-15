using JobTracker.Infrastructure.Models;

namespace JobTracker.Api.Dtos;

// What the client sends to create an application.
// Note what's ABSENT: no Id, no UserId, no CreatedAt, no Version.
// The client physically cannot set ownership or server-managed fields.
public record CreateApplicationRequest(
    string Company,
    string Role,
    ApplicationStatus Status,
    DateOnly? DateApplied,
    string? JobUrl,
    string? SalaryRange,
    string? Location,
    string? Notes);

// What the client sends to update. Same shape; the id comes from the URL,
// not the body, so it can't be spoofed here either.
public record UpdateApplicationRequest(
    string Company,
    string Role,
    ApplicationStatus Status,
    DateOnly? DateApplied,
    string? JobUrl,
    string? SalaryRange,
    string? Location,
    string? Notes);

// What the API sends back. This DOES include server-managed fields,
// because the client should see them — but it's a separate type so we
// control exactly what's exposed (e.g. we never leak another user's data
// shape, and we could omit fields later without touching the entity).
public record ApplicationResponse(
    int Id,
    string Company,
    string Role,
    ApplicationStatus Status,
    DateOnly? DateApplied,
    string? JobUrl,
    string? SalaryRange,
    string? Location,
    string? Notes,
    DateTime CreatedAt,
    DateTime UpdatedAt);