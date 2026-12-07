import { Component, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { NzIconModule, NzIconService } from 'ng-zorro-antd/icon';
import {
  ApartmentOutline,
  AppstoreOutline,
  BellOutline,
  FileSearchOutline,
  LogoutOutline,
  SafetyCertificateOutline,
  SettingOutline,
  TeamOutline,
  ToolOutline,
  UsergroupAddOutline,
} from '@ant-design/icons-angular/icons';
import { AuthService } from '../../core/services/auth.service';
import { NotificationsCenterComponent } from '../../shared/notifications-center/notifications-center.component';
import { LanguageService } from '../../core/services/language.service';
import { LanguageSwitcherComponent } from '../../shared/language-switcher/language-switcher.component';

@Component({
  selector: 'app-directory',
  templateUrl: './directory.component.html',
  styleUrls: ['./directory.component.css'],
  imports: [
    RouterModule,
    NzIconModule,
    NotificationsCenterComponent,
    LanguageSwitcherComponent,
  ],
})
export class DirectoryComponent {
  constructor(
    private router: Router,
    private readonly iconService: NzIconService,
  ) {
    this.iconService.addIcon(
      ApartmentOutline,
      AppstoreOutline,
      BellOutline,
      FileSearchOutline,
      LogoutOutline,
      SafetyCertificateOutline,
      SettingOutline,
      TeamOutline,
      ToolOutline,
      UsergroupAddOutline,
    );
  }
  private readonly auth = inject(AuthService);
  readonly languageService = inject(LanguageService);

  signOut() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
