import { Component, signal, inject, OnInit, effect, computed } from '@angular/core';
import { Router } from '@angular/router';
import { NgApexchartsModule } from 'ng-apexcharts';
import { NavBar } from '../nav-bar/nav-bar';
import { Auth } from '../../services/auth';
import { ThemeService } from '../../services/theme';
import { DailyActivity, MetricsService, StageCount } from '../../services/metrics';

@Component({
  selector: 'app-metrics',
  standalone: true,
  imports: [NavBar, NgApexchartsModule],
  templateUrl: './metrics.html',
  styleUrl: './metrics.scss'
})
export class Metrics implements OnInit {
  private metricsService = inject(MetricsService);
  private auth = inject(Auth);
  private router = inject(Router);
  private theme = inject(ThemeService);

  funnel = signal<StageCount[]>([]);
  funnelChart = signal<any>(null);
  heatmapChart = signal<any>(null);
  activity = signal<DailyActivity[]>([]);
  phoneScreenRate = computed(() => this.rate('PhoneScreen'));
  interviewRate = computed(() => this.rate('Interview'));

  constructor() {
    // effect ONLY builds charts from loaded data + theme — no fetching here
    effect(() => {
      this.theme.theme();   // track theme

      const funnelData = this.funnel();
      if (funnelData.length) this.buildFunnelChart(funnelData);

      const activityData = this.activity();
      if (activityData.length) this.buildHeatmap(activityData);
    });
  }

  ngOnInit(): void {
    // fetch both datasets once; the effect builds charts when they arrive
    this.metricsService.getFunnel().subscribe({
      next: (data) => this.funnel.set(data),
      error: (err) => console.error('Failed to load funnel', err)
    });

    this.metricsService.getActivity().subscribe({
      next: (data) => this.activity.set(data),
      error: (err) => console.error('Failed to load activity', err)
    });
  }

  private buildFunnelChart(data: StageCount[]) {
    const isDark = this.theme.theme() === 'dark';
    const labelColor = isDark ? '#d1d5db' : '#374151';
    const foreColor = isDark ? '#9ca3af' : '#4b5563';

    const order = ['Applied', 'PhoneScreen', 'Interview', 'Offer', 'Accepted', 'Rejected'];
    const sorted = [...data].sort(
      (a, b) => order.indexOf(a.status) - order.indexOf(b.status)
    );

    this.funnelChart.set({
      series: [{ name: 'Applications', data: sorted.map(s => s.count) }],
      chart: {
        type: 'bar',
        height: 350,
        toolbar: { show: false },
        foreColor
      },
      plotOptions: {
        bar: { horizontal: true, borderRadius: 4, distributed: true }
      },
      xaxis: {
        categories: sorted.map(s => s.status),
        labels: { style: { colors: labelColor } }
      },
      yaxis: {
        labels: { style: { colors: labelColor } }
      },
      legend: { show: false },
      dataLabels: {
        enabled: true,
        style: { colors: [isDark ? '#ffffff' : '#111827'] }
      },
      tooltip: { theme: isDark ? 'dark' : 'light' }
    });
  }

  private buildHeatmap(data: DailyActivity[]) {
    const isDark = this.theme.theme() === 'dark';

    // build a lookup of date-string -> count
    const counts = new Map(data.map(d => [d.date, d.count]));

    // show the last ~17 weeks (about 4 months, matching the seed range)
    const weeks = 17;
    const today = new Date();
    // find the most recent Sunday (start of this week)
    const end = new Date(today);
    end.setDate(end.getDate() - end.getDay()); // back to Sunday

    // start = `weeks` weeks before that Sunday
    const start = new Date(end);
    start.setDate(start.getDate() - (weeks - 1) * 7);

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // one series per day-of-week row; each point is a week column
    const series = days.map((dayName, dayIndex) => {
      const points = [];
      for (let w = 0; w < weeks; w++) {
        const cellDate = new Date(start);
        cellDate.setDate(start.getDate() + w * 7 + dayIndex);
        const iso = cellDate.toISOString().slice(0, 10); // "YYYY-MM-DD"
        points.push({
          x: `W${w + 1}`,
          y: counts.get(iso) ?? 0
        });
      }
      return { name: dayName, data: points };
    });

    this.heatmapChart.set({
      series,
      chart: {
        type: 'heatmap',
        height: 250,
        toolbar: { show: false },
        foreColor: isDark ? '#9ca3af' : '#4b5563'
      },
      dataLabels: { enabled: false },
      colors: ['#22c55e'],
      plotOptions: {
        heatmap: {
          shadeIntensity: 0.6,
          radius: 2,
          colorScale: {
            ranges: [
              { from: 0, to: 0, color: isDark ? '#1f2937' : '#ebedf0', name: 'none' },
              { from: 1, to: 1, color: '#9be9a8' },
              { from: 2, to: 3, color: '#40c463' },
              { from: 4, to: 6, color: '#30a14e' },
              { from: 7, to: 100, color: '#216e39' }
            ]
          }
        }
      },
      xaxis: { labels: { show: false }, axisTicks: { show: false }, axisBorder: { show: false } },
      tooltip: { theme: isDark ? 'dark' : 'light' }
    });
  }

  private rate(status: string): number {
    const data = this.funnel();
    const applied = data.find(s => s.status === 'Applied')?.count ?? 0;
    const reached = data.find(s => s.status === status)?.count ?? 0;
    if (applied === 0) return 0;
    return Math.round((reached / applied) * 100);
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}