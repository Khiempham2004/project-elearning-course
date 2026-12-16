import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  AdminUser,
  AdminUsersResponse,
  CreateAdminUser,
  UpdateAdminUser,
} from '../../models/admin-users.model';
import { EMPTY, Observable, expand, map, reduce } from 'rxjs';

interface EnrollmentResponse {
  result: {
    data: any[];
    pagination: {
      page: number;
      limit: number;
      keyword: string;
      total: number;
      totalPages: number;
    };
  };
}
@Injectable({ providedIn: 'root' })
export class AdminUsersService {
  private readonly api = 'http://localhost:3001/api/admin/users';
  constructor(private readonly http: HttpClient) {}

  list(
    page: number,
    limit: number,
    keyword: string = '',
    role: string = '',
    status: string = '',
  ): Observable<AdminUsersResponse> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (keyword.trim()) params = params.set('q', keyword.trim());
    if (role) params = params.set('role', role);
    if (status !== '') {
      params = params.set('status', status);
    }
    return this.http.get<AdminUsersResponse>(this.api, { params });
  }
  listStudentAccounts(): Observable<AdminUser[]> {
    const listPage = (page: number) => this.list(page, 100, '', 'student');
    return listPage(1).pipe(
      expand((response) => {
        const { page, totalPages } = response.result.pagination;
        return page < totalPages ? listPage(page + 1) : EMPTY;
      }),
      map((response) => response.result.data),
      reduce((accounts, page) => [...accounts, ...page], [] as AdminUser[]),
    );
  }
  create(payload: CreateAdminUser): Observable<any> {
    return this.http.post<any>(this.api, payload);
  }
  update(id: string, payload: UpdateAdminUser): Observable<any> {
    return this.http.put<any>(`${this.api}/${id}`, payload);
  }
  remove(id: string): Observable<any> {
    return this.http.delete<any>(`${this.api}/${id}`);
  }
}
