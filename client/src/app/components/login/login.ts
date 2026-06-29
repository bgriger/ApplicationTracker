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
  secret = computed(() => {
    const uri = this.otpUri();
    const match = uri.match(/secret=([^&]+)/);
    return match ? match[1] : '';
  });

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  register() {
    this.errorMessage.set('');
    if (!this.isValidEmail(this.email())) {
      this.errorMessage.set('Please enter a valid email address.');
      return;
    }
    this.auth.register(this.email()).subscribe({
      next: (res) => {
        this.otpUri.set(res.otpUri);
        this.step.set('qr');
      },
      error: () => {
        this.errorMessage.set('Registration failed. Email may already be in use.');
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
      error: () => {
        this.errorMessage.set('Invalid email or OTP code.');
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
    this.step.set('otp');
  }

  proceedToOtp() {
    this.step.set('otp');
  }
}
