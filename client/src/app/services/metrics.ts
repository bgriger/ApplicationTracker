import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface DailyActivity {
  date: string;   // "2026-06-15"
  count: number;
}

export interface StageCount {
  status: string;
  count: number;
}

@Injectable({ providedIn: 'root' })
export class MetricsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/metrics`;

  getActivity(): Observable<DailyActivity[]> {
    return this.http.get<DailyActivity[]>(`${this.apiUrl}/activity`);
  }

  getFunnel(): Observable<StageCount[]> {
    return this.http.get<StageCount[]>(`${this.apiUrl}/funnel`);
  }
}