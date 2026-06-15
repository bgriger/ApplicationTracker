using JobTracker.Infrastructure.Models;

namespace JobTracker.Api.Dtos;

public record CreateApplicationRequest(
    string Company,
    string Role,
    ApplicationStatus Status,
    int InterviewRound,
    DateTime? InterviewDate,
    DateOnly? DateApplied,
    string? JobUrl,
    string? SalaryRange,
    string? Location,
    string? Notes);

public record UpdateApplicationRequest(
    string Company,
    string Role,
    ApplicationStatus Status,
    int InterviewRound,
    DateTime? InterviewDate,
    DateOnly? DateApplied,
    string? JobUrl,
    string? SalaryRange,
    string? Location,
    string? Notes);

public record ApplicationResponse(
    int Id,
    string Company,
    string Role,
    ApplicationStatus Status,
    int InterviewRound,
    DateTime? InterviewDate,
    DateOnly? DateApplied,
    string? JobUrl,
    string? SalaryRange,
    string? Location,
    string? Notes,
    DateTime CreatedAt,
    DateTime UpdatedAt);