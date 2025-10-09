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
@Injectable({
  providedIn: 'root'
})
export class EventService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/events';

  getEvents(): Observable<Event[]> {
    console.log('🌐 EventService: Calling API:', this.apiUrl);
    return this.http.get<Event[]>(this.apiUrl);
  }

  getAllEvents(): Observable<Event[]> {
    return this.getEvents();
  }

  getEventById(id: number): Observable<Event> {
    return this.http.get<Event>(`http://localhost:3000/api/events/${id}`);
  }

  getImageUrl(imagePath: string): string {
    return `http://localhost:3000${imagePath}`;
  }
}