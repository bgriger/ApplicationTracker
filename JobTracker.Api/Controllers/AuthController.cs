using Microsoft.AspNetCore.Mvc;
using JobTracker.Infrastructure.Models;
using JobTracker.Infrastructure.Repositories;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using System.ComponentModel.DataAnnotations;

namespace JobTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IUserRepository _userRepository;
    private readonly IConfiguration _configuration;

    public AuthController(IUserRepository userRepository, IConfiguration configuration)
    {
        _userRepository = userRepository;
        _configuration = configuration;
    }

    [HttpPost("register/begin")]
    public async Task<IActionResult> RegisterBegin([FromBody] RegisterRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();

        var existing = await _userRepository.GetByEmailAsync(email);
        if (existing != null)
            return BadRequest("User already exists");

        var secret = OtpNet.Base32Encoding.ToString(OtpNet.KeyGeneration.GenerateRandomKey(20));
        var otpUri = $"otpauth://totp/JobTracker:{email}?secret={secret}&issuer=JobTracker";

        // No user created — just hand back the secret + QR for the client to confirm.
        return Ok(new { otpUri, secret });
    }

    [HttpPost("register/confirm")]
    public async Task<IActionResult> RegisterConfirm([FromBody] RegisterConfirmRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();

        // guard: email still must not exist (race / double-submit)
        var existing = await _userRepository.GetByEmailAsync(email);
        if (existing != null)
            return BadRequest("User already exists");

        // verify the code against the secret they were given
        var secretBytes = OtpNet.Base32Encoding.ToBytes(request.Secret);
        var totp = new OtpNet.Totp(secretBytes);
        var isValid = totp.VerifyTotp(request.OtpCode, out _, OtpNet.VerificationWindow.RfcSpecifiedNetworkDelay);

        if (!isValid)
            return Unauthorized("Invalid code. Make sure you added the account to your authenticator.");

        // proven — now create the user, already verified
        var user = new User
        {
            Email = email,
            OtpSecret = request.Secret,
            IsVerified = true
        };
        await _userRepository.CreateAsync(user);

        // log them straight in (they just proved themselves)
        var token = GenerateJwtToken(user);
        return Ok(new { token });
    }

    public record RegisterConfirmRequest(
        [Required] [EmailAddress] string Email,
        [Required] string Secret,
        [Required] string OtpCode);

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var user = await _userRepository.GetByEmailAsync(request.Email.Trim().ToLowerInvariant());
        if (user == null)
            return Unauthorized("User not found");

        var secretBytes = OtpNet.Base32Encoding.ToBytes(user.OtpSecret);
        var totp = new OtpNet.Totp(secretBytes);
        var isValid = totp.VerifyTotp(request.OtpCode, out _, OtpNet.VerificationWindow.RfcSpecifiedNetworkDelay);

        if (!isValid)
            return Unauthorized("Invalid OTP code");

        user.IsVerified = true;
        await _userRepository.UpdateAsync(user);

        var token = GenerateJwtToken(user);
        return Ok(new { token });
    }

    private string GenerateJwtToken(User user)
    {
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Email, user.Email)
        };

        if (user.IsDemo)
            claims.Add(new Claim("isDemo", "true"));

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(8),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
    
    [HttpPost("demo")]
    public async Task<IActionResult> DemoLogin()
    {
        var demo = await _userRepository.GetDemoUserAsync();   // see note
        if (demo == null)
            return NotFound("Demo account is not available.");

        var token = GenerateJwtToken(demo);
        return Ok(new { token });
    }
}



public record RegisterRequest(
    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress(ErrorMessage = "Invalid email format.")]
    string Email);

public record LoginRequest(
    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress(ErrorMessage = "Invalid email format.")]
    string Email,
    [Required(ErrorMessage = "OTP code is required.")]
    string OtpCode);