import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';
import { QRCodeComponent } from 'angularx-qrcode';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, QRCodeComponent],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  email = '';
  otpCode = '';
  otpUri = '';
  isRegistering = false;
  errorMessage = '';
  step: 'form' | 'qr' | 'otp' = 'form';

  constructor(private auth: Auth, private router: Router, private cdr: ChangeDetectorRef) {}

  register() {
  this.auth.register(this.email).subscribe({
    next: (res) => {
      this.otpUri = res.otpUri;
      this.step = 'qr';
      this.cdr.detectChanges();
    },
    error: () => {
      this.errorMessage = 'Registration failed. Email may already be in use.';
    }
  });
}

  login() {
    this.auth.login(this.email, this.otpCode).subscribe({
      next: (res) => {
        this.auth.saveToken(res.token);
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        this.errorMessage = 'Invalid email or OTP code.';
      }
    });
  }

  proceedToOtp() {
    this.step = 'otp';
  }
}
