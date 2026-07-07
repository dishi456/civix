import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from './api.config';
import { Petition, Signature } from './models';

export interface PetitionPayload {
  title: string;
  description: string;
  category: string;
  location: string;
  signatureGoal: number;
}

@Injectable({ providedIn: 'root' })
export class PetitionService {
  constructor(private http: HttpClient) {}

  list(filters: { category?: string; location?: string; status?: string } = {}): Observable<Petition[]> {
    let params = new HttpParams();
    if (filters.category) params = params.set('category', filters.category);
    if (filters.location) params = params.set('location', filters.location);
    if (filters.status) params = params.set('status', filters.status);
    return this.http.get<Petition[]>(`${API_URL}/petitions`, { params });
  }

  mine(): Observable<Petition[]> {
    return this.http.get<Petition[]>(`${API_URL}/petitions/mine`);
  }

  signed(): Observable<Petition[]> {
    return this.http.get<Petition[]>(`${API_URL}/petitions/signed`);
  }

  get(id: string): Observable<{ petition: Petition; hasSigned: boolean }> {
    return this.http.get<{ petition: Petition; hasSigned: boolean }>(`${API_URL}/petitions/${id}`);
  }

  signatures(id: string): Observable<Signature[]> {
    return this.http.get<Signature[]>(`${API_URL}/petitions/${id}/signatures`);
  }

  create(payload: PetitionPayload): Observable<Petition> {
    return this.http.post<Petition>(`${API_URL}/petitions`, payload);
  }

  update(id: string, payload: PetitionPayload): Observable<Petition> {
    return this.http.put<Petition>(`${API_URL}/petitions/${id}`, payload);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${API_URL}/petitions/${id}`);
  }

  sign(id: string): Observable<Petition> {
    return this.http.post<Petition>(`${API_URL}/petitions/${id}/sign`, {});
  }

  respond(id: string, message: string, statusUpdate?: string): Observable<Petition> {
    return this.http.post<Petition>(`${API_URL}/petitions/${id}/respond`, { message, statusUpdate });
  }

  changeStatus(id: string, status: string): Observable<Petition> {
    return this.http.patch<Petition>(`${API_URL}/petitions/${id}/status`, { status });
  }
}
