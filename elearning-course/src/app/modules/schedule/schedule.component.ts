import { Component, computed, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { combineLatest } from 'rxjs';
@Component({
  selector: 'app-schedule',
  imports: [],
  templateUrl: './schedule.component.html',
  styleUrl: './schedule.component.css',
})
export class ScheduleComponent {
  change = signal<[string, string]>(['2026-11-01', '2026-11-30']);

  classCode = signal<string>('');

  shift = signal<string>('Sáng');
  reload = signal<number>(0);
  loading = signal<boolean>(false);
  scheduleError = signal<string>('');

  readonly range$ = toObservable(this.classCode);
  readonly classCode$ = toObservable(this.classCode);
  readonly shift$ = toObservable(this.shift);
  readonly reload$ = toObservable(this.reload);
  
  readonly filter$ = combineLatest([
    this.range$,
    this.classCode$,
    this.shift$,
    this.reload$,
  ]);

  changeShift(value : string) {
    this.shift.set('Chiều');
    if (value === 'Tối') {
      this.loading.set(false);
      this.scheduleError.set('Chưa có thông tin lịch học buổi tối');
    }
    this.reload.update((value) => value + 1);
  }
  loadingSchedule = computed(() => {});
}
