import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from './api.config';
import { Poll } from './models';

export interface PollPayload {
  title: string;
  description?: string;
  options: string[];
  targetLocation: string;
  closesAt?: string;
}

@Injectable({ providedIn: 'root' })
export class PollService {
  constructor(private http: HttpClient) {}

  list(location?: string): Observable<Poll[]> {
    let params = new HttpParams();
    if (location) params = params.set('location', location);
    return this.http.get<Poll[]>(`${API_URL}/polls`, { params });
  }

  mine(): Observable<Poll[]> {
    return this.http.get<Poll[]>(`${API_URL}/polls/mine`);
  }

  voted(): Observable<Poll[]> {
    return this.http.get<Poll[]>(`${API_URL}/polls/voted`);
  }

  get(id: string): Observable<{ poll: Poll; hasVoted: boolean; selectedOption: string }> {
    return this.http.get<{ poll: Poll; hasVoted: boolean; selectedOption: string }>(`${API_URL}/polls/${id}`);
  }

  create(payload: PollPayload): Observable<Poll> {
    return this.http.post<Poll>(`${API_URL}/polls`, payload);
  }

  vote(id: string, selectedOption: string): Observable<Poll> {
    return this.http.post<Poll>(`${API_URL}/polls/${id}/vote`, { selectedOption });
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${API_URL}/polls/${id}`);
  }
}
