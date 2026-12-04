import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';

export type AppLanguage = 'vi' | 'en';

const translations: Record<AppLanguage, Record<string, string>> = {
  vi: {
    overview: 'Tổng quan',
    courses: 'Khóa học',
    categories: 'Danh mục khóa học',
    enrollments: 'Đăng ký khóa học',
    users: 'Tài khoản',
    activities: 'Lịch & bài tập',
    students: 'Học viên',
    teachers: 'Giảng viên',
    reports: 'Báo cáo',
    settings: 'Cài đặt',
    logout: 'Đăng xuất',
    settingsTitle: 'Cài đặt',
    settingsSubtitle: 'Quản lý hồ sơ, bảo mật và tùy chọn giao diện.',
    profile: 'Hồ sơ',
    profileDesc: 'Thông tin tài khoản',
    preferences: 'Tùy chọn',
    preferencesDesc: 'Giao diện & thông báo',
    security: 'Bảo mật',
    securityDesc: 'Mật khẩu & đăng xuất',
  },
  en: {
    overview: 'Overview',
    courses: 'Courses',
    categories: 'Course categories',
    enrollments: 'Course enrollments',
    users: 'Accounts',
    activities: 'Schedule & assignments',
    students: 'Students',
    teachers: 'Teachers',
    reports: 'Reports',
    settings: 'Settings',
    logout: 'Logout',
    settingsTitle: 'Settings',
    settingsSubtitle: 'Manage profile, security and interface preferences.',
    profile: 'Profile',
    profileDesc: 'Account information',
    preferences: 'Preferences',
    preferencesDesc: 'Appearance & notifications',
    security: 'Security',
    securityDesc: 'Password & sign out',
  },
};

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  readonly language = signal<AppLanguage>('vi');

  constructor() {
    const saved = localStorage.getItem('language');
    this.applyLanguage(saved === 'en' ? 'en' : 'vi');
  }

  applyLanguage(language: AppLanguage): void {
    this.language.set(language);
    this.document.documentElement.lang = language;
    localStorage.setItem('language', language);
  }

  translate(key: string): string {
    return translations[this.language()][key] ?? key;
  }
}
