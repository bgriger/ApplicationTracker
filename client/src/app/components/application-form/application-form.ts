import { Component, signal, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApplicationRequest, ApplicationStatus } from '../../models/application';

@Component({
  selector: 'app-application-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './application-form.html',
  styleUrl: './application-form.scss'
})
export class ApplicationForm {
  save = output<ApplicationRequest>();
  cancel = output<void>();

  company = signal('');
  role = signal('');
  status = signal<ApplicationStatus>('Applied');

  statuses: ApplicationStatus[] = ['Applied', 'PhoneScreen', 'Interview', 'Offer', 'Rejected', 'Accepted'];

  submit() {
  this.save.emit({
    company: this.company(),
    role: this.role(),
    status: this.status(),
    interviewRound: 0,
    dateApplied: null,
    jobUrl: null,
    salaryRange: null,
    location: null,
    notes: null
  });
}
}
