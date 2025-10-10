import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

interface Registration {
  id: number;
  name: string;
  email: string;
  event_name: string;
  ticket_price: number;
  donation: number;
  total_amount: number;
  created_at: string;
}

interface Event {
  id: number;
  name: string;
  location: string;
  date: string;
  ticket_price: number;
  status: string;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  private router = inject(Router);
  private http = inject(HttpClient);

  adminName: string = '';
  registrations: Registration[] = [];
  events: Event[] = [];
  
  showRegistrations: boolean = false;
  showEvents: boolean = false;
  loading: boolean = false;

  ngOnInit(): void {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      this.router.navigate(['/admin-login']);
      return;
    }
    this.adminName = localStorage.getItem('adminName') || 'Admin';
  }

  getHeaders(): HttpHeaders {
    const token = localStorage.getItem('adminToken');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  viewRegistrations(): void {
    this.showRegistrations = true;
    this.showEvents = false;
    this.loading = true;

    this.http.get<Registration[]>('http://localhost:3000/api/admin/registrations', {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.registrations = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading registrations:', err);
        this.loading = false;
        if (err.status === 401 || err.status === 403) {
          alert('Session expired. Please login again.');
          this.logout();
        }
      }
    });
  }

  viewEvents(): void {
    this.showEvents = true;
    this.showRegistrations = false;
    this.loading = true;

    this.http.get<Event[]>('http://localhost:3000/api/events').subscribe({
      next: (data) => {
        this.events = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading events:', err);
        this.loading = false;
      }
    });
  }

  deleteEvent(id: number): void {
    if (!confirm('Are you sure you want to delete this event?')) {
      return;
    }

    this.http.delete(`http://localhost:3000/api/admin/events/${id}`, {
      headers: this.getHeaders()
    }).subscribe({
      next: () => {
        alert('Event deleted successfully!');
        this.viewEvents();
      },
      error: (err) => {
        console.error('Error deleting event:', err);
        alert('Failed to delete event');
      }
    });
  }

  logout(): void {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminName');
    this.router.navigate(['/admin-login']);
  }
}