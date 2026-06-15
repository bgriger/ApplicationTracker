import { Component, signal, output, input, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Application, ApplicationRequest, ApplicationStatus } from '../../models/application';
import { toLocalInput } from '../../utils/date';

@Component({
  selector: 'app-application-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './application-form.html',
  styleUrl: './application-form.scss'

})


export class ApplicationForm {
  // Optional existing application — when provided, the form is in edit mode.
  application = input<Application | null>(null);

  save = output<ApplicationRequest>();
  cancel = output<void>();
  salaryRange = signal('');
  notes = signal('');
  company = signal('');
  role = signal('');
  status = signal<ApplicationStatus>('Applied');
  interviewRound = signal(0);
  interviewDate = signal('');

  statuses: ApplicationStatus[] = ['Applied', 'PhoneScreen', 'Interview', 'Offer', 'Rejected', 'Accepted'];
  salaryRanges: string[] = ['Under 50k', '50k–75k', '75k–100k', '100k–125k', '125k–150k', '150k–200k', '200k+'];

  constructor() {
    // When an application is passed in, pre-fill the fields from it.
    effect(() => {
      const app = this.application();
      if (app) {
        this.company.set(app.company);
        this.role.set(app.role);
        this.status.set(app.status);
        this.interviewRound.set(app.interviewRound);
        this.salaryRange.set(app.salaryRange ?? '');
        this.notes.set(app.notes ?? '');
        this.interviewDate.set(app.interviewDate ? toLocalInput(app.interviewDate) : '');
      }
    });
  }

  submit() {
    this.save.emit({
      company: this.company(),
      role: this.role(),
      status: this.status(),
      interviewRound: this.interviewRound(),
      interviewDate: this.interviewDate()
        ? new Date(this.interviewDate()).toISOString()
        : null,
      dateApplied: this.application()?.dateApplied ?? null,
      jobUrl: this.application()?.jobUrl ?? null,
      salaryRange: this.salaryRange() || null,
      location: this.application()?.location ?? null,
      notes: this.notes() || null,
    });
  }
}
