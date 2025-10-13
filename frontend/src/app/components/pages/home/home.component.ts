import { Component, OnInit } from '@angular/core';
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
  allEvents: Event[] = [];
  filteredEvents: Event[] = [];
  loading: boolean = false;
  error: string = '';
  currentFilter: string = 'all';

  constructor(
    private eventService: EventService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.loading = true;
    this.error = '';

    this.eventService.getEvents().subscribe({
      next: (events) => {
        this.allEvents = events;

        if (this.allEvents.length === 0) {
          this.filteredEvents = [];
          return;
        }

        // Show all events by default
        this.filterEvents('all');
      },
      error: (error) => {
        console.error('Error loading events:', error);
        this.error = 'Failed to load events. Please try again later.';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  filterEvents(filterType: string): void {
    this.loading = true;
    this.error = '';
    this.currentFilter = filterType;

    let filteredEvents: Event[] = [];

    if (filterType === 'all') {
      // Use all events from initial load
      filteredEvents = [...this.allEvents];
    } else {
      // Filter by status
      const currentDate = new Date();
      const today = currentDate.toISOString().split('T')[0];
      const currentTime = currentDate.toTimeString().split(' ')[0];

      filteredEvents = this.allEvents.filter(event => {
        const eventDate = event.date;
        const eventTime = event.time || '00:00:00';

        switch (filterType) {
          case 'upcoming':
            return eventDate > today || (eventDate === today && eventTime > currentTime);
          case 'past':
            return eventDate < today || (eventDate === today && eventTime < currentTime);
          default:
            return true;
        }
      });
    }

    this.filteredEvents = filteredEvents;
    this.updateActiveFilter(filterType);
    this.loading = false;
  }

  updateActiveFilter(filterType: string): void {
    // Remove active class from all buttons
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
      btn.classList.remove('active');
    });

    // Add active class to clicked button
    const buttonMap: { [key: string]: string } = {
      'all': 'allBtn',
      'upcoming': 'upcomingBtn',
      'past': 'pastBtn'
    };

    const activeButton = document.getElementById(buttonMap[filterType]);
    if (activeButton) {
      activeButton.classList.add('active');
    }
  }

  formatDate(dateString: string): string {
    const eventDate = new Date(dateString);
    return eventDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  viewEventDetails(eventId: number): void {
    // Navigate to event detail page with event ID as query parameter
    this.router.navigate(['/event-detail'], {
      queryParams: { id: eventId }
    });
  }
}
