import { Injectable, inject } from '@angular/core';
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
  ticket_price?: number;
  goal_amount?: number;
  progress_amount?: number;
  progress_percentage?: number;
}

export interface RegistrationData {
  name: string;
  email: string;
  event_id: number | null;
  donation: number;
  ticket_price: number;
}

export interface RegistrationResponse {
  message: string;
  registration_id?: number;
}

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3000';
  private apiUrl = `${this.baseUrl}/api/events`;

  getEvents(): Observable<Event[]> {
    console.log('🌐 EventService: Calling API:', this.apiUrl);
    return this.http.get<Event[]>(this.apiUrl);
  }

  getAllEvents(): Observable<Event[]> {
    return this.getEvents();
  }

  getEventById(id: number): Observable<Event> {
    console.log('🔍 EventService: Getting event by ID:', id);
    return this.http.get<Event>(`${this.apiUrl}/${id}`);
  }

  registerForEvent(data: RegistrationData): Observable<RegistrationResponse> {
    console.log('📝 EventService: Registering for event:', data);
    return this.http.post<RegistrationResponse>(`${this.baseUrl}/api/register`, data);
  }

  getImageUrl(imagePath: string): string {
    // If imagePath already includes full URL, return as is
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    // If imagePath starts with /, remove it to avoid double slashes
    const path = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${this.baseUrl}/${path}`;
  }
}
