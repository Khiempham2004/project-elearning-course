import { Component, inject } from '@angular/core';
import { Router, RouterModule, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationsCenterComponent } from '../../shared/notifications-center/notifications-center.component';
import { LanguageSwitcherComponent } from '../../shared/language-switcher/language-switcher.component';
import { ThemeService } from '../../core/services/theme.service';
import { LanguageService } from '../../core/services/language.service';
@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css'],
  imports: [
    RouterModule,
    RouterOutlet,
    NotificationsCenterComponent,
    LanguageSwitcherComponent,
  ],
})
export class AdminLayoutComponent {
  constructor(private router: Router) {}
  private readonly auth = inject(AuthService);
  readonly themeService = inject(ThemeService);
  readonly languageService = inject(LanguageService);
  singout() {
    this.auth.logout();
    this.router.navigate(['login']);
  }
}
