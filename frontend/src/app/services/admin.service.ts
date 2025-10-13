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
  user_name: string;
  user_email: string;
  user_phone: string;
  event_id: number;
  event_name: string;
  tickets_purchased: number;
  registration_date: string;
}

export interface Event {
  id: number;
  name: string;
  location: string;
  date: string;
  time: string;
  description: string;
  status: string;
  image: string;
  category_id: number;
  goal_amount: number;
  ticket_price: number;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface DashboardStats {
  totalEvents: number;
  activeEvents: number;
  totalRegistrations: number;
  totalRevenue: number;
  eventsByStatus: Array<{ status: string; count: number }>;
  recentRegistrations: Array<{
    id: number;
    user_name: string;
    user_email: string;
    user_phone: string;
    event_name: string;
    tickets_purchased: number;
    registration_date: string;
  }>;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);
  private baseUrl = 'https://24118929.it.scu.edu.au//api/admin';

  // Regular headers for JSON requests
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('adminToken');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }


  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, credentials);
  }

  getRegistrations(): Observable<Registration[]> {
    return this.http.get<Registration[]>(`${this.baseUrl}/registrations`, {
      headers: this.getHeaders()
    });
  }

  getEvents(): Observable<Event[]> {
    return this.http.get<Event[]>('https://24118929.it.scu.edu.au/api/events');
  }

  createEvent(eventData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/events`, eventData, {
      headers: this.getHeaders()
    });
  }

  updateEvent(id: number, eventData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/events/${id}`, eventData, {
      headers: this.getHeaders()
    });
  }

  deleteEvent(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/events/${id}`, {
      headers: this.getHeaders()
    });
  }

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.baseUrl}/dashboard/stats`, {
      headers: this.getHeaders()
    });
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/categories`, {
      headers: this.getHeaders()
    });
  }

  createCategory(category: { name: string; description?: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/categories`, category, {
      headers: this.getHeaders()
    });
  }

  updateCategory(id: number, category: { name: string; description?: string }): Observable<any> {
    return this.http.put(`${this.baseUrl}/categories/${id}`, category, {
      headers: this.getHeaders()
    });
  }

  deleteCategory(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/categories/${id}`, {
      headers: this.getHeaders()
    });
  }

  getRegistrationById(id: number): Observable<Registration> {
    return this.http.get<Registration>(`${this.baseUrl}/registrations/${id}`, {
      headers: this.getHeaders()
    });
  }

  updateRegistration(id: number, registration: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/registrations/${id}`, registration, {
      headers: this.getHeaders()
    });
  }

  deleteRegistration(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/registrations/${id}`, {
      headers: this.getHeaders()
    });
  }
}
