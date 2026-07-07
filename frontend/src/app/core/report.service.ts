import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from './api.config';
import { MyActivity, ReportOverview, User } from './models';

@Injectable({ providedIn: 'root' })
export class ReportService {
  constructor(private http: HttpClient) {}

  overview(): Observable<ReportOverview> {
    return this.http.get<ReportOverview>(`${API_URL}/reports/overview`);
  }

  myActivity(): Observable<MyActivity> {
    return this.http.get<MyActivity>(`${API_URL}/reports/my-activity`);
  }

  exportCsv(): Observable<Blob> {
    return this.http.get(`${API_URL}/reports/export`, { responseType: 'blob' });
  }

  officials(): Observable<User[]> {
    return this.http.get<User[]>(`${API_URL}/officials`);
  }
}
