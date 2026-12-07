import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';

export type AppLanguage = 'vi' | 'en';

const translations: Record<AppLanguage, Record<string, string>> = {
  vi: {
    adminWorkspace: 'QUẢN TRỊ HỆ THỐNG',
    adminTitle: 'Learnify Admin',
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
    directoryWorkspace: 'QUẢN LÝ DANH MỤC',
    directoryTitle: 'Hệ thống quản lý danh mục',
    directoryPortfolio: 'Quản lý danh mục các cấp',
    directoryRooms: 'Quản lý danh mục các phòng',
    directoryUsers: 'Danh bạ người dùng',
    directoryRoles: 'Quản lý vai trò / phân quyền',
    directoryFeatures: 'Quản lý chức năng hệ thống',
    directoryGroups: 'Quản lý nhóm người dùng',
    directoryConfiguration: 'Quản lý cấu hình hệ thống',
    directoryLogs: 'Quản lý nhật ký hệ thống',
    directoryNotifications: 'Quản lý thông báo',
    teacherRole: 'Giảng viên',
    teacherWorkspace: 'KHÔNG GIAN GIẢNG VIÊN',
    teacherOverview: 'Tổng quan',
    teacherCourses: 'Khóa học của tôi',
    teacherLessons: 'Bài giảng',
    teacherActivities: 'Dạy học, học viên & chấm bài',
    studentWorkspace: 'MENU HỌC TẬP',
    studentOverview: 'Tổng quan',
    studentCourses: 'Khóa học của tôi',
    studentSchedule: 'Lịch học',
    studentAssignments: 'Bài tập',
    studentExams: 'Bài kiểm tra',
    studentProgress: 'Kết quả học tập',
    studentInformation: 'Thông tin cá nhân',
    studentMenu: 'Menu tài khoản',
    studentCorner: 'Góc học tập',
    studentMotivation: 'Kiên trì mỗi ngày, tiến bộ từng bước.',
    courseManager: 'Quản lý khóa học',
    loginHeading: 'Chào mừng đến với EduLearn',
    loginIntro: 'Đăng nhập để tiếp tục học tập và quản lý khóa học.',
    login: 'Đăng nhập',
    register: 'Đăng ký',
    username: 'Tên đăng nhập',
    usernameRequired: 'Tên đăng nhập là bắt buộc',
    usernamePlaceholder: 'Nhập tên đăng nhập',
    password: 'Mật khẩu',
    passwordRequired: 'Mật khẩu là bắt buộc',
    rememberMe: 'Ghi nhớ đăng nhập',
    forgotPassword: 'Quên mật khẩu?',
  },
  en: {
    adminWorkspace: 'SYSTEM ADMINISTRATION',
    adminTitle: 'Learnify Admin',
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
    directoryWorkspace: 'DIRECTORY MANAGEMENT',
    directoryTitle: 'Directory management system',
    directoryPortfolio: 'Manage hierarchical categories',
    directoryRooms: 'Manage department categories',
    directoryUsers: 'User directory',
    directoryRoles: 'Manage roles / permissions',
    directoryFeatures: 'Manage system features',
    directoryGroups: 'Manage user groups',
    directoryConfiguration: 'Manage configuration',
    directoryLogs: 'System logs',
    directoryNotifications: 'Manage notifications',
    teacherRole: 'Teacher',
    teacherWorkspace: 'TEACHER WORKSPACE',
    teacherOverview: 'Overview',
    teacherCourses: 'My courses',
    teacherLessons: 'Lessons',
    teacherActivities: 'Teaching, students & grading',
    studentWorkspace: 'LEARNING MENU',
    studentOverview: 'Overview',
    studentCourses: 'My courses',
    studentSchedule: 'Schedule',
    studentAssignments: 'Assignments',
    studentExams: 'Exams',
    studentProgress: 'Learning progress',
    studentInformation: 'Personal information',
    studentMenu: 'Account menu',
    studentCorner: 'Study corner',
    studentMotivation: 'Keep going every day, improve step by step.',
    courseManager: 'Course management',
    loginHeading: 'Welcome to EduLearn',
    loginIntro: 'Sign in to continue learning and managing courses.',
    login: 'Login',
    register: 'Register',
    username: 'Username',
    usernameRequired: 'Username is required',
    usernamePlaceholder: 'Enter your username',
    password: 'Password',
    passwordRequired: 'Password is required',
    rememberMe: 'Remember me',
    forgotPassword: 'Forgot password?',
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
