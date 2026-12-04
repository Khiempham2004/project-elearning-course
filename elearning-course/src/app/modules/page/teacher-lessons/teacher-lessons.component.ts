import {
  Component,
  ElementRef,
  Host,
  HostListener,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CorusesService } from '../../../core/services/coruses.service';
import { NzPaginationComponent } from 'ng-zorro-antd/pagination';
import { NzSelectComponent } from 'ng-zorro-antd/select';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';

interface LessonItem {
  _id: string;
  section: string;
  title: string;
  contentType: 'text' | 'video' | 'pdf';
  textContent?: string;
  videoUrl?: string;
  pdfUrl?: string;
  order: number;
}

interface LectureSelect {
  _id: string;
  title: string;
}
@Component({
  selector: 'app-teacher-lessons',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    NzPaginationComponent,
    NzSelectComponent,
    NzFormModule,
    NzIconModule,
  ],
  templateUrl: './teacher-lessons.component.html',
  styleUrl: './teacher-lessons.component.css',
})
export class TeacherLessonsComponent implements OnInit {
  @ViewChild('lectureSelect') lectureSelect!: ElementRef;
  readonly courses = signal<any[]>([]);
  readonly lessons = signal<LessonItem[]>([]);
  readonly courseId = signal('');
  readonly loading = signal(false);
  readonly error = signal('');
  readonly notice = signal('');
  readonly courseLoading = signal(true);
  readonly page = signal(1);
  readonly limit = signal(10);
  readonly total = signal(0);
  readonly totalPages = signal(0);
  readonly lectureResults = signal<LessonItem[]>([]);
  readonly lessonSearch = signal('');
  private lectureSearchRequestId = 0;
  private lessonListRequestId = 0;
  editingId = '';
  lectureSearch = '';
  isLectureSelect = false;
  isLectureEditting = false;
  selectedLectureLesson: LectureSelect | null = null;

  form = this.emptyForm();

  lectures: LectureSelect[] = [];
  constructor(private readonly courseService: CorusesService) {}
  ngOnInit(): void {
    this.courseService.getAllCourses('', 1, 100).subscribe({
      next: (response) => {
        const payload = response?.result;
        this.courses.set(payload?.data ?? []);
        this.courseLoading.set(false);
      },
      error: (error) => {
        this.error.set(error?.error?.message ?? 'Không tải được khóa học.');
        this.courseLoading.set(false);
      },
    });
  }

  @HostListener('document:click', ['$event'])
  onclickOutside(event: MouseEvent) {
    if (
      this.lectureSelect &&
      !this.lectureSelect.nativeElement.contains(event.target)
    ) {
      this.isLectureSelect = false;
      this.isLectureEditting = false;
      this.lectureSearch = this.selectedLectureLesson?.title ?? '';
    }
  }

  onLectureFocus() {
    this.isLectureSelect = true;
    this.isLectureEditting = !!this.selectedLectureLesson;
    if (this.selectedLectureLesson) {
      this.lectureSearch = '';
      this.lessonSearch.set('');
      this.page.set(1);
      this.load('');
    }
    this.loadLectureOptions(this.lectureSearch);
  }

  get filteredLectures(): LessonItem[] {
    return this.lectureResults();
  }
  searchLectures(searchTerm: string): void {
    this.lectureSearch = searchTerm;
    this.isLectureSelect = true;
    this.isLectureEditting = false;
    this.lessonSearch.set(searchTerm.trim());
    this.page.set(1);
    this.load(searchTerm);
    this.loadLectureOptions(searchTerm);
  }
  private loadLectureOptions(searchTerm: string): void {
    const keyword = searchTerm.trim();
    const requestId = ++this.lectureSearchRequestId;
    if (!this.courseId()) {
      this.lectureResults.set(this.lessons());
      return;
    }

    this.courseService
      .getLessons(this.courseId(), 1, 100, keyword)
      .subscribe({
        next: (response) => {
          if (requestId !== this.lectureSearchRequestId) return;
          this.lectureResults.set(response?.result?.data ?? []);
        },
        error: (error) => {
          if (requestId !== this.lectureSearchRequestId) return;
          this.error.set(
            error?.error?.message ?? 'Không tìm kiếm được bài giảng.',
          );
        },
      });
  }
  selectLecture(lecture: LessonItem) {
    this.selectedLectureLesson = {
      _id: lecture._id,
      title: lecture.title,
    };
    this.lectureSearch = lecture.title;
    this.isLectureSelect = false;
    this.isLectureEditting = false;
  }
  clearLectureSearch() {
    this.lectureSearch = '';
    this.selectedLectureLesson = null;
    this.isLectureSelect = true;
    this.isLectureEditting = false;
    this.lectureSearchRequestId++;
    this.lessonSearch.set('');
    this.page.set(1);
    this.load('');
    this.loadLectureOptions('');
  }

  changePage(page: any) {
    this.page.set(page);
    this.load(this.lessonSearch());
  }

  changePageSize(pagesize: number) {
    this.limit.set(pagesize);
    this.page.set(1);
    this.load(this.lessonSearch());
  }

  optionSelect = [
    { label: '5', value: 5 },
    { label: '10', value: 10 },
    { label: '15', value: 15 },
    { label: '20', value: 20 },
  ];
  private emptyForm() {
    return {
      section: 'Chương 1',
      title: '',
      contentType: 'text' as 'text' | 'video' | 'pdf',
      textContent: '',
      videoUrl: '',
      pdfUrl: '',
      order: 1,
    };
  }
  selectedCourse(): any | null {
    return (
      this.courses().find((course) => course._id === this.courseId()) ?? null
    );
  }
  selectCourse(id: string): void {
    this.lectureSearchRequestId++;
    this.lessonListRequestId++;
    this.lectureResults.set([]);
    this.lectureSearch = '';
    this.lessonSearch.set('');
    this.selectedLectureLesson = null;
    this.courseId.set(id);
    this.reset();
    this.page.set(1);
    this.total.set(0);
    this.totalPages.set(0);

    if (!id) {
      this.lessons.set([]);
      return;
    }
    this.load();
  }
  load(searchTerm: string = this.lessonSearch()): void {
    if (!this.courseId()) return;
    this.loading.set(true);
    const requestId = ++this.lessonListRequestId;
    this.courseService
      .getLessons(this.courseId(), this.page(), this.limit(), searchTerm)
      .subscribe({
        next: (response) => {
          if (requestId !== this.lessonListRequestId) return;
          const results = response?.result;
          this.lessons.set(results.data ?? []);
          this.total.set(results.pagination.total ?? 0);
          this.totalPages.set(results?.pagination?.totalPages ?? 0);

          this.page.set(results.pagination.page ?? 1);
          this.loading.set(false);
        },
        error: (error) => {
          if (requestId !== this.lessonListRequestId) return;
          this.error.set(error?.error?.message ?? 'Không tải được bài giảng.');
          this.loading.set(false);
        },
      });
  }
  save(): void {
    this.error.set('');
    this.notice.set('');
    if (!this.courseId() || !this.form.title.trim()) {
      this.error.set('Chọn khóa học và nhập tên bài giảng.');
      return;
    }
    if (
      !Number.isInteger(Number(this.form.order)) ||
      Number(this.form.order) < 1
    ) {
      this.error.set('Thứ tự bài giảng phải là số nguyên lớn hơn hoặc bằng 1.');
      return;
    }
    if (this.form.contentType === 'text' && !this.form.textContent.trim()) {
      this.error.set('Nhập nội dung bài đọc để học viên có thể học.');
      return;
    }
    if (this.form.contentType === 'video' && !this.form.videoUrl.trim()) {
      this.error.set('Nhập URL video.');
      return;
    }
    if (this.form.contentType === 'pdf' && !this.form.pdfUrl.trim()) {
      this.error.set('Nhập URL tài liệu PDF.');
      return;
    }
    const request = this.editingId
      ? this.courseService.updateLesson(
          this.courseId(),
          this.editingId,
          this.form,
        )
      : this.courseService.createLesson(this.courseId(), this.form);
    request.subscribe({
      next: (response) => {
        const course = this.courses().find(
          (item) => item._id === this.courseId(),
        );
        const pending =
          course?.approvalStatus && course.approvalStatus !== 'approved';
        this.notice.set(
          pending
            ? 'Bài giảng đã lưu; admin cần duyệt khóa học trước khi học viên nhìn thấy.'
            : response.message,
        );
        this.reset();
        this.load();
      },
      error: (error: any) =>
        this.error.set(error?.error?.message ?? 'Không lưu được bài giảng.'),
    });
  }
  edit(lesson: LessonItem): void {
    this.editingId = lesson._id;
    this.form = {
      section: lesson.section,
      title: lesson.title,
      contentType: lesson.contentType,
      textContent: lesson.textContent ?? '',
      videoUrl: lesson.videoUrl ?? '',
      pdfUrl: lesson.pdfUrl ?? '',
      order: lesson.order ?? 0,
    };
  }
  remove(lesson: LessonItem): void {
    if (!window.confirm(`Xóa bài giảng “${lesson.title}”?`)) return;
    this.courseService.deleteLesson(this.courseId(), lesson._id).subscribe({
      next: (response) => {
        this.notice.set(response?.message ?? 'Đã xóa bài giảng.');
        this.load();
      },
      error: (error) =>
        this.error.set(error?.error?.message ?? 'Không xóa được bài giảng.'),
    });
  }
  move(lesson: LessonItem, delta: number): void {
    const list = [...this.lessons()].sort((a, b) => a.order - b.order);
    const index = list.findIndex((item) => item._id === lesson._id);
    const other = list[index + delta];
    if (!other || lesson.section !== other.section) return;
    const currentOrder = lesson.order;
    lesson.order = other.order;
    other.order = currentOrder;
    this.courseService
      .updateLesson(this.courseId(), lesson._id, lesson)
      .subscribe({
        next: () =>
          this.courseService
            .updateLesson(this.courseId(), other._id, other)
            .subscribe({
              next: () => this.load(),
              error: (error) =>
                this.error.set(
                  error?.error?.message ?? 'Không sắp xếp được bài giảng.',
                ),
            }),
        error: (error) =>
          this.error.set(
            error?.error?.message ?? 'Không sắp xếp được bài giảng.',
          ),
      });
  }
  reset(): void {
    this.editingId = '';
    this.form = this.emptyForm();
  }
}
