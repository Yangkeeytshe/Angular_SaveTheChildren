import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { EventService, Event } from '../../../services/event.service';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './event-detail.component.html',
  styleUrls: ['./event-detail.component.css']
})
export class EventDetailComponent implements OnInit {
  private eventService = inject(EventService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  
  event: Event | null = null;
  loading: boolean = true;
  error: string = '';

  ngOnInit(): void {
    console.log('📄 EventDetailComponent initialized');
    this.loadEventDetails();
  }

  loadEventDetails(): void {
    // Get the event ID from query parameters
    this.route.queryParams.subscribe(params => {
      const eventId = params['id'];
      
      if (!eventId) {
        console.error('❌ No event ID provided');
        this.error = 'No event selected.';
        this.loading = false;
        return;
      }

      console.log('🔍 Loading event with ID:', eventId);
      this.loading = true;
      this.error = '';

      this.eventService.getEventById(eventId).subscribe({
        next: (event) => {
          console.log('✅ Event received:', event);
          this.event = event;
          this.loading = false;
        },
        error: (err) => {
          console.error('❌ Error loading event:', err);
          console.error('Error details:', err.message);
          this.error = 'Error loading event details.';
          this.loading = false;
        }
      });
    });
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  getProgressPercentage(): number {
    if (!this.event) return 0;
    return parseFloat(this.event.progress_percentage?.toString() || '0');
  }

  getTicketPrice(): string {
    if (!this.event) return '0.00';
    return parseFloat(this.event.ticket_price?.toString() || '0').toFixed(2);
  }

  getGoalAmount(): string {
    if (!this.event) return '0.00';
    return parseFloat(this.event.goal_amount?.toString() || '0').toFixed(2);
  }

  getProgressAmount(): string {
    if (!this.event) return '0.00';
    return parseFloat(this.event.progress_amount?.toString() || '0').toFixed(2);
  }

  getImageUrl(): string {
    if (!this.event || !this.event.image) return 'assets/images/default-event.jpg';
    return this.eventService.getImageUrl(this.event.image);
  }
}