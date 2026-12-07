import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationsCenterComponent } from '../../shared/notifications-center/notifications-center.component';
import { LanguageService } from '../../core/services/language.service';
import { LanguageSwitcherComponent } from '../../shared/language-switcher/language-switcher.component';

@Component({
  selector: 'app-directory',
  templateUrl: './directory.component.html',
  styleUrls: ['./directory.component.css'],
  imports: [RouterModule, NotificationsCenterComponent, LanguageSwitcherComponent],
})
export class DirectoryComponent implements OnInit {
  isCollapsed = true;
  isMenuOpen = false;
  constructor(private router: Router) {}
  private readonly auth = inject(AuthService);
  readonly languageService = inject(LanguageService);

  ngOnInit() {}
  signOut() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }
}
