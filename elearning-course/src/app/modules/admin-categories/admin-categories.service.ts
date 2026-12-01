import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AdminCategoriesResponse,
  CreateCategory,
  UpdateCategory,
} from '../../models/admin-categories.model';

@Injectable({ providedIn: 'root' })
export class AdminCategoriesService {
  private readonly api = 'http://localhost:3001/api/admin/categories';
  constructor(private readonly http: HttpClient) {}
  list(
    q: string = '',
    status: string = '',
    page: number = 1,
    limit: number = 10,
  ): Observable<AdminCategoriesResponse> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (q.trim()) params = params.set('q', q.trim());
    if (status !== '') params = params.set('status', status);
    return this.http.get<any>(this.api, { params });
  }
  create(payload: CreateCategory): Observable<any> {
    return this.http.post<any>(this.api, payload);
  }
  update(id: string, payload: UpdateCategory): Observable<any> {
    return this.http.put<any>(`${this.api}/${id}`, payload);
  }
  remove(id: string): Observable<any> {
    return this.http.delete<any>(`${this.api}/${id}`);
  }
}
