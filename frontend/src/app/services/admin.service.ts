import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  admin?: {
    id: number;
    name: string;
    email: string;
  };
  error?: string;
}

export interface Registration {
  id: number;
  name: string;
  email: string;
  event_id: number;
  event_name: string;
  ticket_price: number;
  donation: number;
  total_amount: number;
  created_at: string;
}

export interface Event {
  id: number;
  name: string;
  location: string;
  date: string;
  time: string;
  description: string;
  status: string;
  image: string;  // Already includes full URL from backend
  category: string;
  ticket_price: number;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3000/api/admin';

  // Regular headers for JSON requests
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('adminToken');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  // Headers for file upload (FormData) - NO Content-Type!
  private getFileUploadHeaders(): HttpHeaders {
    const token = localStorage.getItem('adminToken');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
      // DO NOT set Content-Type - browser will set it automatically with boundary
    });
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    console.log('🔐 AdminService: Attempting login');
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, credentials);
  }

  getRegistrations(): Observable<Registration[]> {
    console.log('📋 AdminService: Fetching registrations');
    return this.http.get<Registration[]>(`${this.baseUrl}/registrations`, {
      headers: this.getHeaders()
    });
  }

  getEvents(): Observable<Event[]> {
    console.log('📅 AdminService: Fetching events');
    return this.http.get<Event[]>('http://localhost:3000/api/events').pipe(
      map(events => {
        console.log('✅ Received events:', events.length);
        // Image URLs are already complete from backend, no need to modify
        events.forEach(event => {
          console.log(`📸 Event ${event.id}: ${event.image}`);
        });
        return events;
      })
    );
  }

  createEvent(formData: FormData): Observable<any> {
    console.log('➕ AdminService: Creating event');
    console.log('📦 FormData contents:');
    formData.forEach((value, key) => {
      if (value instanceof File) {
        console.log(`  ${key}: [File] ${value.name} (${value.size} bytes)`);
      } else {
        console.log(`  ${key}:`, value);
      }
    });
    
    return this.http.post(`${this.baseUrl}/events`, formData, {
      headers: this.getFileUploadHeaders()
    });
  }

  updateEvent(id: number, formData: FormData): Observable<any> {
    console.log('✏️ AdminService: Updating event', id);
    console.log('📦 FormData contents:');
    formData.forEach((value, key) => {
      if (value instanceof File) {
        console.log(`  ${key}: [File] ${value.name} (${value.size} bytes)`);
      } else {
        console.log(`  ${key}:`, value);
      }
    });
    
    return this.http.put(`${this.baseUrl}/events/${id}`, formData, {
      headers: this.getFileUploadHeaders()
    });
  }

  deleteEvent(id: number): Observable<any> {
    console.log('🗑️ AdminService: Deleting event', id);
    return this.http.delete(`${this.baseUrl}/events/${id}`, {
      headers: this.getHeaders()
    });
  }
}