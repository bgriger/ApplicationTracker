import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  // 'dark' is the default; track current theme as a signal
  theme = signal<'dark' | 'light'>('dark');

  constructor() {
    // restore saved preference on startup
    const saved = localStorage.getItem('theme') as 'dark' | 'light' | null;
    if (saved) {
      this.theme.set(saved);
    }
    this.apply();
  }

  toggle() {
    this.theme.set(this.theme() === 'dark' ? 'light' : 'dark');
    localStorage.setItem('theme', this.theme());
    this.apply();
  }

  private apply() {
    // dark is the default (no attribute); light sets data-theme="light"
    if (this.theme() === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }
}