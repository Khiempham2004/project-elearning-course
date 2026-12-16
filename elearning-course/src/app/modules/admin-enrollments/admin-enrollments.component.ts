import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminEnrollmentsService } from './admin-enrollments.service';
import { CorusesService } from '../../core/services/coruses.service';
import { NzPaginationComponent } from 'ng-zorro-antd/pagination';
import { NzOptionComponent, NzSelectComponent } from 'ng-zorro-antd/select';
import { AdminEnrollment, EnrollmentStatus } from '../../models/admin-enrolments.model';
import { normalizeEnrollmentStatus } from '../../core/utils/enrollment-status.util';
import { EMPTY, expand, map, reduce } from 'rxjs';
import { Course } from '../../models/course.model';
import { NzFormModule } from 'ng-zorro-antd/form';

@Component({
  selector: 'app-admin-enrollments',
  standalone: true,
  imports: [
    FormsModule,
    DatePipe,
    NzPaginationComponent,
    NzSelectComponent,
    NzOptionComponent,
    NzFormModule,
  ],
  templateUrl: './admin-enrollments.component.html',
  styleUrl: './admin-enrollments.component.css',
})
export class AdminEnrollmentsComponent implements OnInit {
  readonly items = signal<any[]>([]);
  readonly courses = signal<Course[]>([]);
  readonly coursesLoading = signal(false);
  readonly coursesError = signal('');
  readonly total = signal(0);
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly loading = signal(false);
  readonly error = signal('');
  keyword = '';
  courseId = '';
  courseSearch = '';
  status = '';
  readonly progressDraft: Record<string, number> = {};
  readonly lessonsDraft: Record<string, number> = {};
  @ViewChild('courseSelect') private courseSelect!: NzSelectComponent;
  constructor(
    private readonly service: AdminEnrollmentsService,
    private readonly courseService: CorusesService,
  ) {}
  ngOnInit(): void {
    this.load();
    this.loadCourses();
  }
  private loadCourses(): void {
    const fetchPage = (page: number) =>
      this.courseService.getAllCourses('', page, 100);
    this.coursesLoading.set(true);
    this.coursesError.set('');
    fetchPage(1)
      .pipe(
        expand((response) => {
          const { page, totalPages } = response.result.pagination;
          return page < totalPages ? fetchPage(page + 1) : EMPTY;
        }),
        map((response) => response.result.data),
        reduce((allCourses, pageCourses) => [...allCourses, ...pageCourses], [] as Course[]),
      )
      .subscribe({
        next: (courses) => {
          this.courses.set(courses);
          this.coursesLoading.set(false);
        },
        error: (error) => {
          this.coursesError.set(
            error?.error?.message ?? 'Không tải được danh sách khóa học.',
          );
          this.coursesLoading.set(false);
        },
      });
  }
  load(): void {
    this.loading.set(true);
    this.service
      .list(
        this.page(),
        this.pageSize(),
        this.keyword,
        this.courseId,
        this.status,
      )
      .subscribe({
        next: (res) => {
          // API list response is wrapped as { result: { data, pagination } }.
          const payload = res?.result;
          const items = (payload?.data ?? []).map((item: AdminEnrollment) => ({
            ...item,
            status: this.canonicalStatus(item.status),
          }));
          this.items.set(items);
          for (const item of items) {
            this.progressDraft[item._id] = this.progressValue(item);
            this.lessonsDraft[item._id] = item.completedLessons ?? 0;
          }
          this.total.set(payload?.pagination?.total ?? items.length);
          if (payload?.pagination?.page) {
            this.page.set(payload.pagination.page);
          }
          this.error.set('');
          this.loading.set(false);
        },
        error: (error) => {
          this.error.set(
            error?.error?.message ?? 'Không tải được danh sách đăng ký.',
          );
          this.loading.set(false);
        },
      });
  }
  search(): void {
    this.page.set(1);
    this.load();
  }
  onCourseChange(courseId: string | null): void {
    this.courseId = courseId ?? '';
    this.search();
  }
  onCourseSearch(value: string): void {
    this.courseSearch = value;
  }
  clearCourseFilter(): void {
    const hadSelectedCourse = Boolean(this.courseId);
    this.courseSearch = '';
    this.courseSelect.clearInput();
    if (hadSelectedCourse) {
      this.courseId = '';
      this.search();
    }
  }
  changePage(page: number): void {
    this.page.set(page);
    this.load();
  }
  changePageSize(pagesize:number):void{
    this.pageSize.set(pagesize);
    this.page.set(1);
    this.load();
  }
  updateStatus(item: AdminEnrollment, status: EnrollmentStatus): void {
    this.service.update(item._id, { status }).subscribe({
      next: () => this.load(),
      error: (error) =>
        this.error.set(
          error?.error?.message ?? 'Không đổi được trạng thái đăng ký.',
        ),
    });
  }
  updateProgress(item: any): void {
    const progress = Number(this.progressDraft[item._id] ?? item.progress);
    const completedLessons = Number(
      this.lessonsDraft[item._id] ?? item.completedLessons,
    );
    this.service.update(item._id, { progress, completedLessons }).subscribe({
      next: () => this.load(),
      error: (error) =>
        this.error.set(error?.error?.message ?? 'Không lưu được tiến độ.'),
    });
  }
  progressValue(item: AdminEnrollment): number {
    const progress = Number(item.progressPercentage ?? item.progress ?? 0);
    return Number.isFinite(progress) ? Math.min(100, Math.max(0, progress)) : 0;
  }
  private canonicalStatus(status: string): EnrollmentStatus {
    switch (normalizeEnrollmentStatus(status)) {
      case 'not-started':
        return 'NotStarted';
      case 'active':
        return 'InProgress';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'cancelled';
      default:
        return 'NotStarted';
    }
  }
  lastLessonTitle(item: AdminEnrollment): string {
    return typeof item.lastLessonId === 'object' && item.lastLessonId
      ? item.lastLessonId.title
      : 'Chưa bắt đầu';
  }
  studentName(item: any): string {
    return item.studentId?.userName ?? 'Tài khoản đã xóa';
  }
  courseName(item: any): string {
    return item.courseId
      ? `${item.courseId.courseCode} · ${item.courseId.courseName}`
      : 'Khóa học đã xóa';
  }
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.total() / this.pageSize()));
  }
   optionAdminEnrollment = [
    { label: '5', value: 5 },
    { label: '10', value: 10 },
    { label: '15', value: 15 },
    { label: '20', value: 20 },
  ];

}
