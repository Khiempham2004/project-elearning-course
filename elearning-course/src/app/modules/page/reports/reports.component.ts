import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminDashboardData, DashboardService } from '../../../core/services/Dashboard.service';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonComponent } from 'ng-zorro-antd/button';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [RouterLink, NzIconModule, NzButtonComponent],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css'],
})
export class ReportsComponent implements OnInit {
  readonly dashboard = signal<AdminDashboardData | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  constructor(private readonly dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadReport();
  }

  loadReport(): void {
    this.loading.set(true);
    this.error.set('');
    this.dashboardService.getDashboard().subscribe({
      next: ({ data }) => {
        this.dashboard.set(data);
        this.loading.set(false);
      },
      error: (error) => {
        this.error.set(error?.error?.message ?? 'Không thể tải dữ liệu báo cáo.');
        this.loading.set(false);
      },
    });
  }

  maxTrendValue(): number {
    const trend = this.dashboard()?.studentTrend ?? [];
    return Math.max(1, ...trend.map((item) => Math.max(item.count, item.enrollments)));
  }

  barHeight(value: number): number {
    return value === 0 ? 3 : Math.max(8, Math.round((value / this.maxTrendValue()) * 100));
  }

  statusCount(status: string): number {
    return this.dashboard()?.courseStatuses?.[status] ?? 0;
  }

  printReport(): void {
    window.print();
  }

  exportCsv(): void {
    const data = this.dashboard();
    if (!data) return;
    const rows = [
      ['Chỉ số', 'Giá trị'],
      ['Tổng học viên', data.totals.students],
      ['Tổng giảng viên', data.totals.teachers],
      ['Tổng khóa học', data.totals.courses],
      ['Khóa học đang mở', data.totals.activeCourses],
      ['Lượt đăng ký', data.totals.enrollments],
      ['Khóa học chờ duyệt', data.totals.pendingCourses],
      ['Lượt đăng ký chờ duyệt', data.totals.pendingEnrollments ?? 0],
      [],
      ['Tháng', 'Học viên mới', 'Lượt đăng ký mới'],
      ...data.studentTrend.map((item) => [item.label, item.count, item.enrollments]),
      [],
      ['Danh mục', 'Số khóa học'],
      ...data.courseCategories.map((item) => [item.name, item.count]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bao-cao-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }
}
