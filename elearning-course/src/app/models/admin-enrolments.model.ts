export type EnrollmentStatus =
  | 'NotStarted'
  | 'InProgress'
  | 'Completed'
  | 'active'
  | 'completed'
  | 'cancelled';

export interface EnrollmentStudent {
  _id: string;
  userName: string;
  email: string;
  role: 'admin' | 'teacher' | 'student' | 'course' | 'directory';
  status: boolean;
  avatarUrl: string;
}

export interface EnrollmentCourse {
  _id: string;
  // Bổ sung các field khóa học
  // sau khi kiểm tra Course Schema
}

export interface EnrollmentLesson {
  _id: string;
  title: string;
}

export interface AdminEnrollment {
  _id: string;
  studentId: string | EnrollmentStudent;
  courseId: string | EnrollmentCourse;
  status: EnrollmentStatus;
  progress: number;
  progressPercentage: number;
  completedLessons: number;
  totalLessons: number;
  completedLessonIds: string[];
  lastLessonId: string | EnrollmentLesson | null;
  enrolledAt: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EnrollmentPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminEnrollmentsResponse {
  result: {
    data: AdminEnrollment[];
    pagination: EnrollmentPagination;
  };
}
