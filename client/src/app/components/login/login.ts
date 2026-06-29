import { Component, signal, inject, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';
import { QRCodeComponent } from 'angularx-qrcode';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, QRCodeComponent],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  private auth = inject(Auth);
  private router = inject(Router);

  email = signal('');
  otpCode = signal('');
  otpUri = signal('');
  errorMessage = signal('');
  step = signal<'form' | 'qr' | 'otp'>('form');
  mode = signal<'login' | 'register'>('login');
  secret = signal('');

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  private extractError(err: any, fallback: string): string {
    const validationErrors = err?.error?.errors;
    if (validationErrors) {
      const messages = Object.values(validationErrors).flat();
      if (messages.length) return messages.join(' ');
    }
    if (typeof err?.error === 'string') return err.error;
    return fallback;
  }

  register() {
    this.errorMessage.set('');
    if (!this.isValidEmail(this.email())) {
      this.errorMessage.set('Please enter a valid email address.');
      return;
    }
    this.mode.set('register');
    this.auth.registerBegin(this.email()).subscribe({
      next: (res) => {
        this.otpUri.set(res.otpUri);
        this.secret.set(res.secret);
        this.step.set('qr');
      },
      error: (err) => {
        this.errorMessage.set(this.extractError(err, 'Registration failed. Email may already be in use.'));
      }
    });
  }

  login() {
    this.errorMessage.set('');
    this.auth.login(this.email(), this.otpCode()).subscribe({
      next: (res) => {
        this.auth.saveToken(res.token);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.errorMessage.set(this.extractError(err, 'Invalid email or OTP code.'));
      }
    });
  }

  back() {
    this.errorMessage.set('');
    this.step.set('form');
  }


  proceedToLogin() {
    this.errorMessage.set('');
    if (!this.isValidEmail(this.email())) {
      this.errorMessage.set('Please enter a valid email address.');
      return;
    }
    this.mode.set('login');
    this.step.set('otp');
  }

  proceedToOtp() {
    this.step.set('otp');
  }

  submitOtp() {
    this.errorMessage.set('');
    if (this.mode() === 'register') {
      this.auth.registerConfirm(this.email(), this.secret(), this.otpCode()).subscribe({
        next: (res) => {
          this.auth.saveToken(res.token);
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.errorMessage.set(this.extractError(err, 'Invalid code. Make sure you added the account to your authenticator.'));
        }
      });
    } else {
      this.auth.login(this.email(), this.otpCode()).subscribe({
        next: (res) => {
          this.auth.saveToken(res.token);
          this.router.navigate(['/dashboard']);
        },
        error: () => {
          this.errorMessage.set('Invalid email or OTP code.');  // generic, no enumeration leak
        }
      });
    }
  }

  demoLogin() {
    this.errorMessage.set('');
    this.auth.demoLogin().subscribe({
      next: (res) => {
        this.auth.saveToken(res.token);
        this.router.navigate(['/dashboard']);
      },
      error: () => this.errorMessage.set('Demo is unavailable right now.')
    });
  }
}
