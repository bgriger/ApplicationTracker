import { Component, signal, inject } from '@angular/core';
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

  register() {
    this.errorMessage.set('');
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
    if (!this.email()) {
      this.errorMessage.set('Enter your email first.');
      return;
    }
    this.errorMessage.set('');
    this.step.set('otp');
  }

  proceedToOtp() {
    this.step.set('otp');
  }
}
