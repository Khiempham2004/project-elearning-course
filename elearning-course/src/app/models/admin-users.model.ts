export type UserRole = 'admin' | 'teacher' | 'student' | 'course' | 'directory';

export interface AdminUser {
  _id: string;
  userName: string;
  email: string;
  role: UserRole;
  status: boolean;
  avatarUrl: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAdminUser {
  userName: string;
  password: string;
  email: string;
  role?: UserRole;
  status?: boolean;
  avatarUrl?: string;
}

export interface UpdateAdminUser {
  userName?: string;
  password?: string;
  email?: string;
  role?: UserRole;
  status?: boolean;
  avatarUrl?: string;
}

export interface AdminUsersResponse {
  result: {
    data: AdminUser[];
    pagination: AdminUsersPagination;
  };
}

export interface AdminUsersPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
