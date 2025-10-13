import { Component, OnInit } from '@angular/core';
import { EventService, Event } from '../../../services/event.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search.html',
  styleUrl: './search.css'
})
export class SearchComponent implements OnInit {
  allEvents: Event[] = [];
  filteredEvents: Event[] = [];
  loading: boolean = false;
  error: string = '';
  currentFilter: string = 'all';
  searchForm = {
    date: '',
    location: '',
    category: ''
  };
  categories: string[] = [];

  constructor(
    private eventService: EventService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadEvents();
    this.loadCategories();
  }

  loadEvents(): void {
    this.loading = true;
    this.error = '';

    this.eventService.getEvents().subscribe({
      next: (events:any) => {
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

      filteredEvents = this.allEvents.filter((event:any) => {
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

  loadCategories(): void {
    this.eventService.getCategories().subscribe({
      next: (cats: any) => {
        this.categories = cats.map((cat: any) => cat.name);
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      }
    });
  }

  onSearch(): void {
    this.loading = true;
    this.error = '';

    // Build search parameters
    const searchParams: any = {};
    if (this.searchForm.date) {
      searchParams.date = this.searchForm.date;
    }
    if (this.searchForm.location) {
      searchParams.location = this.searchForm.location;
    }
    if (this.searchForm.category) {
      searchParams.category = this.searchForm.category;
    }

    this.eventService.searchEvents(searchParams).subscribe({
      next: (events: Event[]) => {
        this.filteredEvents = events;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error searching events:', error);
        this.error = 'Failed to search events. Please try again.';
        this.loading = false;
      }
    });
  }

  clearFilters(): void {
    this.searchForm = {
      date: '',
      location: '',
      category: ''
    };
    this.filterEvents('all');
  }

  viewEventDetails(eventId: number): void {
    // Navigate to event detail page with event ID as query parameter
    this.router.navigate(['/event-detail'], {
      queryParams: { id: eventId }
    });
  }
}
