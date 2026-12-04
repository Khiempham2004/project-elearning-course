import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthUser } from '../../../models/auth.model';
import { ThemeService } from '../../../core/services/theme.service';
import { AppLanguage, LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css'],
})
export class SettingsComponent implements OnInit {
  readonly themeService = inject(ThemeService)
  readonly languageService = inject(LanguageService);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  readonly activeTab = signal<'account' | 'preferences' | 'security'>(
    'account',
  );

  userName = '';
  email = '';
  avatarUrl = '';
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  theme: 'light' | 'dark' = 'light';
  language: AppLanguage = 'vi';
  emailNotifications = true;
  courseNotifications = true;
  compactMode = false;

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.loadProfile();
    this.loadPreferent();
    this.theme = this.themeService.theme();
    this.language = this.languageService.language();
  }

  appleThemeChange(theme : 'light' | 'dark') {
    this.themeService.applyTheme(theme);
  }

  loadPreferent(): void {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      this.theme = savedTheme;
    }
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage === 'vi' || savedLanguage === 'en') {
      this.language = savedLanguage;
    }
    this.emailNotifications = localStorage.getItem('emailNotification') !== 'false';
    this.courseNotifications = localStorage.getItem('courseNotifications') !== 'false';
    this.compactMode = localStorage.getItem('compactMode') === 'true';
    this.appleThemeChange(this.theme);
    this.languageService.applyLanguage(this.language);
    document.body.classList.toggle('compact-mode', this.compactMode);
  }
  savedPreferent(): void {
    this.themeService.savedTheme(this.theme);
    this.languageService.applyLanguage(this.language);
    localStorage.setItem('theme', this.theme);
    localStorage.setItem('language', this.language);
    localStorage.setItem('compactMode', String(this.compactMode));
    localStorage.setItem('emailNotification', String(this.emailNotifications));
    localStorage.setItem(
      'courseNotifications',
      String(this.courseNotifications),
    );

    this.message.set('Đã lưu vùng tùy chọn thành công');
  }

  setTab(tab: 'account' | 'preferences' | 'security'): void {
    this.activeTab.set(tab);
  }

  // private loadPreferences(): void {
  //   try {
  //     const savedTheme = localStorage.getItem('theme');
  //     const saved = JSON.parse(localStorage.getItem('admin-settings') ?? '{}');
  //     this.theme = saved.theme === 'dark' ? 'dark' : 'light';
  //     this.language = saved.language === 'en' ? 'en' : 'vi';
  //     this.emailNotifications = saved.emailNotifications !== false;
  //     this.courseNotifications = saved.courseNotifications !== false;
  //     this.compactMode = saved.compactMode === true;
  //     document.documentElement.dataset['theme'] = this.theme;
  //     document.body.classList.toggle('compact-mode', this.compactMode);
  //     if (savedTheme === 'dark' || savedTheme === 'light') {
  //       this.theme = savedTheme;
  //     }
  //     this.appleTheme();
  //   } catch {
  //     this.theme = 'light';
  //   }
  // }

  private loadProfile(): void {
    this.loading.set(true);
    this.authService.getProfile().subscribe({
      next: (response: any) => {
        const user = response?.user as AuthUser | undefined;
        if (user) this.applyProfile(user);
        this.loading.set(false);
      },
      error: () => {
        const saved = localStorage.getItem('user');
        if (saved) {
          try {
            this.applyProfile(JSON.parse(saved) as AuthUser);
          } catch {}
        }
        this.loading.set(false);
      },
    });
  }

  private applyProfile(user: AuthUser): void {
    this.userName = user.userName ?? '';
    this.email = user.email ?? '';
    this.avatarUrl = user.avatarUrl ?? '';
    if (user.preferences) {
      if (user.preferences.theme) this.theme = user.preferences.theme;
      if (user.preferences.language) this.language = user.preferences.language;
      if (typeof user.preferences.compactMode === 'boolean') this.compactMode = user.preferences.compactMode;
      if (typeof user.preferences.emailNotifications === 'boolean') this.emailNotifications = user.preferences.emailNotifications;
      if (typeof user.preferences.courseNotifications === 'boolean') this.courseNotifications = user.preferences.courseNotifications;
      this.themeService.savedTheme(this.theme);
      this.languageService.applyLanguage(this.language);
      document.body.classList.toggle('compact-mode', this.compactMode);
    }
  }

  chooseAvatar(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      this.error.set('Ảnh đại diện không được vượt quá 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      this.avatarUrl = String(reader.result ?? '');
      this.error.set('');
    };
    reader.readAsDataURL(file);
  }

  saveAccount(): void {
    this.message.set('');
    this.error.set('');
    if (!this.userName.trim() || !this.email.trim()) {
      this.error.set('Vui lòng nhập tên đăng nhập và email.');
      return;
    }
    this.saving.set(true);
    this.authService
      .updateProfile({
        userName: this.userName.trim(),
        email: this.email.trim(),
        avatarUrl: this.avatarUrl,
      })
      .subscribe({
        next: (response) => {
          const user = response?.user ?? response?.data?.user;
          if (user) {
            this.applyProfile(user);
            localStorage.setItem('user', JSON.stringify(user));
          }
          this.message.set(response?.message ?? 'Đã lưu thông tin tài khoản.');
          this.saving.set(false);
        },
        error: (response) => {
          this.error.set(
            response?.error?.message ?? 'Không thể lưu thông tin tài khoản.',
          );
          this.saving.set(false);
        },
      });
  }

  changePassword(): void {
    this.message.set('');
    this.error.set('');
    if (!this.currentPassword || !this.newPassword) {
      this.error.set('Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới.');
      return;
    }
    if (this.newPassword.length < 8) {
      this.error.set('Mật khẩu mới phải có ít nhất 8 ký tự.');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.error.set('Mật khẩu xác nhận không khớp.');
      return;
    }
    this.saving.set(true);
    this.authService
      .updateProfile({
        userName: this.userName,
        email: this.email,
        currentPassword: this.currentPassword,
        newPassword: this.newPassword,
      })
      .subscribe({
        next: (response) => {
          this.currentPassword = '';
          this.newPassword = '';
          this.confirmPassword = '';
          this.message.set(response?.message ?? 'Đã đổi mật khẩu.');
          this.saving.set(false);
        },
        error: (response) => {
          this.error.set(response?.error?.message ?? 'Không thể đổi mật khẩu.');
          this.saving.set(false);
        },
      });
  }

  savePreferences(): void {
    const preferences = {
      theme: this.theme,
      language: this.language,
      emailNotifications: this.emailNotifications,
      courseNotifications: this.courseNotifications,
      compactMode: this.compactMode,
    };
    localStorage.setItem('admin-settings', JSON.stringify(preferences));
    this.themeService.savedTheme(this.theme);
    this.languageService.applyLanguage(this.language);
    localStorage.setItem('theme', this.theme);
    localStorage.setItem('language', this.language);
    localStorage.setItem('compactMode', String(this.compactMode));
    localStorage.setItem('emailNotification', String(this.emailNotifications));
    localStorage.setItem('courseNotifications', String(this.courseNotifications));
    document.body.classList.toggle('compact-mode', this.compactMode);
    this.authService.updateProfile({
      userName: this.userName,
      email: this.email,
      preferences,
    }).subscribe({
      next: () => this.message.set('Đã lưu tùy chọn hiển thị, ngôn ngữ và thông báo.'),
      error: (response) => this.error.set(response?.error?.message ?? 'Đã lưu tùy chọn trên thiết bị, nhưng không đồng bộ được lên tài khoản.'),
    });
    this.error.set('');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
