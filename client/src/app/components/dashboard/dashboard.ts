import { Component, signal, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';
import { ApplicationService } from '../../services/application';
import { Application, ApplicationRequest, ApplicationStatus } from '../../models/application';
import { ApplicationForm } from '../application-form/application-form';
import { FormsModule } from '@angular/forms';
import { NavBar } from '../nav-bar/nav-bar';
import { CdkDropList, CdkDrag, CdkDragDrop, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { toLocalInput } from '../../utils/date';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ApplicationForm, FormsModule, NavBar, CdkDropList, CdkDrag, CdkDropListGroup],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private applicationService = inject(ApplicationService);
  private toast = inject(ToastService);
  private auth = inject(Auth);
  private router = inject(Router);

  applications = signal<Application[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  // Modal state: null = create mode, an application = edit mode
  editingApp = signal<Application | null>(null);
  modalOpen = signal(false);
  datePromptApp = signal<Application | null>(null);
  datePromptValue = signal('');

  constructor(){ }

  ngOnInit(): void {
    this.loadApplications();
  }

  columns: ApplicationStatus[] = ['Applied', 'PhoneScreen', 'Interview', 'Offer', 'Rejected', 'Accepted'];

  grouped = computed(() => {
    const groups: Record<string, Application[]> = {};
    for (const col of this.columns) {
      groups[col] = this.applications().filter(a => a.status === col);
    }
    return groups;
  });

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

  private blockedInDemo(): boolean {
    if (this.auth.isDemo()) {
      this.toast.show('Saving is disabled in the demo account.');
      return true;
    }
    return false;
  }

  drop(event: CdkDragDrop<Application[]>, targetStatus: ApplicationStatus) {
    if (this.blockedInDemo()) return;
    console.log('DROP FIRED', event.previousContainer === event.container, event.item.data);
    if (event.previousContainer === event.container) return;
    const app = event.item.data as Application;
    if (app.status === targetStatus) return;
    this.changeStatus(app, targetStatus);
  }

  openCreate() {
    this.editingApp.set(null);
    this.modalOpen.set(true);
  }

  openEdit(app: Application) {
    this.editingApp.set(app);
    this.modalOpen.set(true);
  }

  closeModal() {
    this.modalOpen.set(false);
    this.editingApp.set(null);
  }

  handleSave(request: ApplicationRequest) {
    if (this.blockedInDemo()) return;
    const editing = this.editingApp();
    const call = editing
      ? this.applicationService.update(editing.id, request)
      : this.applicationService.create(request);

    call.subscribe({
      next: () => {
        this.closeModal();
        this.loadApplications();
      },
      error: (err) => {
        this.error.set(editing ? 'Failed to update application.' : 'Failed to create application.');
        console.error(err);
      }
    });
  }

  changeStatus(app: Application, newStatus: ApplicationStatus) {
    if (this.blockedInDemo()) return;
    this.applicationService.update(app.id, {
      company: app.company,
      role: app.role,
      status: newStatus,
      interviewRound: app.interviewRound,
      interviewDate: app.interviewDate,
      dateApplied: app.dateApplied,
      jobUrl: app.jobUrl,
      salaryRange: app.salaryRange,
      location: app.location,
      notes: app.notes
    }).subscribe({
      next: () => {
        this.loadApplications();
        // prompt for a date when entering a scheduled stage without one
        if (newStatus === 'Interview' || newStatus === 'PhoneScreen') {
          this.openDatePrompt({ ...app, status: newStatus });
        }
      },
      error: (err) => {
        this.error.set('Failed to update status.');
        console.error(err);
      }
    });
  }

  setRound(app: Application, round: number) {
    if (this.blockedInDemo()) return;
    this.applications.update(apps =>
      apps.map(a => a.id === app.id ? { ...a, interviewRound: round } : a)
    );
    this.applicationService.update(app.id, {
      company: app.company, role: app.role, status: app.status,
      interviewRound: round, interviewDate: app.interviewDate,
      dateApplied: app.dateApplied, jobUrl: app.jobUrl,
      salaryRange: app.salaryRange, location: app.location, notes: app.notes
    }).subscribe({
      next: () => {
        this.openDatePrompt({ ...app, interviewRound: round });
      },
      error: (err) => {
        this.error.set('Failed to update round.');
        console.error(err);
        this.loadApplications();
      }
    });
  }

  openDatePrompt(app: Application) {
    this.datePromptApp.set(app);
    // pre-fill with existing date if any, converted to local input format
    this.datePromptValue.set(app.interviewDate ? toLocalInput(app.interviewDate) : '');
  }

  saveDatePrompt() {
    if (this.blockedInDemo()) return;
    const app = this.datePromptApp();
    if (!app) return;
    const iso = this.datePromptValue() ? new Date(this.datePromptValue()).toISOString() : null;
    this.applicationService.update(app.id, {
      company: app.company, role: app.role, status: app.status,
      interviewRound: app.interviewRound, interviewDate: iso,
      dateApplied: app.dateApplied, jobUrl: app.jobUrl,
      salaryRange: app.salaryRange, location: app.location, notes: app.notes
    }).subscribe({
      next: () => { this.loadApplications(); this.closeDatePrompt(); },
      error: (err) => { this.error.set('Failed to save date.'); console.error(err); }
    });
  }

  closeDatePrompt() {
    this.datePromptApp.set(null);
    this.datePromptValue.set('');
  }



  deleteApplication(id: number) {
    if (this.blockedInDemo()) return;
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