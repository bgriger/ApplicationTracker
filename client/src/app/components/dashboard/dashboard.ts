import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';
import { ApplicationService } from '../../services/application';
import { Application, ApplicationRequest } from '../../models/application';
import { ApplicationForm } from '../../application-form/application-form';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ApplicationForm],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  private applicationService = inject(ApplicationService);

  applications = signal<Application[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  showForm = signal(false);

  // Your existing auth/router dependencies, kept as constructor injection.
  constructor(private auth: Auth, private router: Router) {}

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    this.loading.set(true);
    this.error.set(null);

    this.applicationService.getAll().subscribe({
      next: (apps) => {
        this.applications.set(apps);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load applications.');
        this.loading.set(false);
        console.error(err);
      }
    });
  }

  handleSave(request: ApplicationRequest) {
  this.applicationService.create(request).subscribe({
    next: () => {
      this.showForm.set(false);
      this.loadApplications();
    },
    error: (err) => {
      this.error.set('Failed to create application.');
      console.error(err);
    }
  });
}

deleteApplication(id: number) {
  if (!confirm('Delete this application?')) return;
  this.applicationService.delete(id).subscribe({
    next: () => this.loadApplications(),
    error: (err) => {
      this.error.set('Failed to delete application.');
      console.error(err);
    }
  });
}

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
