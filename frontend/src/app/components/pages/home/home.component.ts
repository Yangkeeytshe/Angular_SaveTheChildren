import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { EventService, Event } from '../../../services/event.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  private eventService = inject(EventService);
  private router = inject(Router);
  
  events: Event[] = [];
  loading: boolean = true;
  error: string = '';

  ngOnInit(): void {
    console.log('🏠 HomeComponent initialized');
    this.loadEvents();
  }

  loadEvents(): void {
    console.log('🔍 Loading events...');
    this.loading = true;
    this.error = '';
    
    this.eventService.getEvents().subscribe({
      next: (events) => {
        console.log('✅ Events received:', events);
        console.log('📊 Number of events:', events.length);
        this.events = events;
        this.loading = false;
      },
      error: (err) => {
        console.error('❌ Error loading events:', err);
        console.error('Error details:', err.message);
        this.error = 'Failed to load events. Check console for details.';
        this.loading = false;
      }
    });
  }

  goToEvent(id: number): void {
    console.log('Navigating to event:', id);
    this.router.navigate(['/event-detail'], { queryParams: { id } });
  }

  getImageUrl(imagePath: string): string {
    return this.eventService.getImageUrl(imagePath);
  }
}