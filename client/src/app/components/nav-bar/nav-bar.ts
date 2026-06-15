import { Component, output, inject } from '@angular/core';
import { ThemeService } from '../../services/theme';
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './nav-bar.html',
  styleUrl: './nav-bar.scss'
})
export class NavBar {
  logout = output<void>();
  theme = inject(ThemeService);
}