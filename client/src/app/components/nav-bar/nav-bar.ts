import { Component, output, inject } from '@angular/core';
import { ThemeService } from '../../services/theme';

@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [],
  templateUrl: './nav-bar.html',
  styleUrl: './nav-bar.scss'
})
export class NavBar {
  logout = output<void>();
  theme = inject(ThemeService);
}