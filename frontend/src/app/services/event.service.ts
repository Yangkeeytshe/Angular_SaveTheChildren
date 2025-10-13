import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Event {
  id: number;
  name: string;
  location: string;
  date: string;
  time: string;
  description: string;
  status: string;
  image: string;
  category?: string;
  ticket_price: number;
  goal_amount?: number;
  progress_amount?: number;
  progress_percentage?: number;
}

export interface RegistrationData {
  event_id: number;
  user_name: string;
  user_email: string;
  user_phone: string;
  tickets_purchased: number;
}

export interface RegistrationResponse {
  message: string;
  registrationId: number;
}

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private http: HttpClient;
  private baseUrl = 'http://localhost:3000';
  private apiUrl = `${this.baseUrl}/api/events`;

  constructor(http: HttpClient) {
    this.http = http;
  }

  getEvents(): Observable<Event[]> {
    return this.http.get<Event[]>(this.apiUrl);
  }

  getEventById(id: number): Observable<Event> {
    return this.http.get<Event>(`${this.apiUrl}/${id}`);
  }

  registerForEvent(data: RegistrationData): Observable<RegistrationResponse> {
    return this.http.post<RegistrationResponse>(`${this.baseUrl}/api/registrations`, data);
  }

  getImageUrl(imagePath: string): string {
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    const path = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${this.baseUrl}/${path}`;
  }

  searchEvents(params: any): Observable<Event[]> {
    let url = `${this.baseUrl}/api/search`;
    const queryParams = new URLSearchParams();
    
    if (params.date) queryParams.append('date', params.date);
    if (params.location) queryParams.append('location', params.location);
    if (params.category) queryParams.append('category', params.category);
    
    if (queryParams.toString()) {
      url += `?${queryParams.toString()}`;
    }
    
    return this.http.get<Event[]>(url);
  }

  getCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/api/categories`);
  }
}
