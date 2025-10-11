import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { EventService, Event, RegistrationData, RegistrationResponse } from '../../../services/event.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  private eventService = inject(EventService);

  events: Event[] = [];
  selectedEvent: Event | null = null;
  selectedEventId: number | null = null;
  
  name: string = '';
  email: string = '';
  donation: number = 0;
  
  loading: boolean = true;
  successMessage: string = '';
  errorMessage: string = '';
  isEventLocked: boolean = false;

  ngOnInit(): void {
    console.log('📝 RegisterComponent initialized');
    this.loadEvents();
  }

  loadEvents(): void {
    console.log('🔍 Loading events...');
    this.loading = true;
    
    this.eventService.getEvents().subscribe({
      next: (events: Event[]) => {
        console.log('✅ Events loaded:', events);
        console.log('📊 First event data:', events[0]); // Debug: Check first event structure
        console.log('💰 First event ticket_price:', events[0]?.ticket_price); // Debug: Check ticket_price
        this.events = events;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('❌ Error loading events:', err);
        this.showError('Failed to load events');
        this.loading = false;
      }
    });
  }

  onEventSelected(): void {
    if (!this.selectedEventId) {
      this.selectedEvent = null;
      return;
    }

    this.selectedEvent = this.events.find(e => e.id === this.selectedEventId) || null;
    this.isEventLocked = true;
    
    console.log('🎟️ Event selected:', this.selectedEvent);
    console.log('💵 Ticket price:', this.selectedEvent?.ticket_price);
    console.log('🔍 Type of ticket_price:', typeof this.selectedEvent?.ticket_price);
  }

  getTicketPrice(): string {
    if (!this.selectedEvent) return '0.00';
    return parseFloat(this.selectedEvent.ticket_price?.toString() || '0').toFixed(2);
  }

  formatPrice(price: any): string {
    return parseFloat(price?.toString() || '0').toFixed(2);
  }

  getTotalAmount(): string {
    if (!this.selectedEvent) return '0.00';
    const ticketPrice = parseFloat(this.selectedEvent.ticket_price?.toString() || '0');
    const donationAmount = this.donation || 0;
    return (ticketPrice + donationAmount).toFixed(2);
  }

  onSubmit(): void {
    if (!this.selectedEventId) {
      this.showError('Please select an event');
      return;
    }

    if (!this.name || !this.email) {
      this.showError('Please fill in all required fields');
      return;
    }

    const registrationData: RegistrationData = {
      name: this.name,
      email: this.email,
      event_id: this.selectedEventId,
      donation: this.donation || 0
    };

    console.log('Submitting registration:', registrationData);

    this.eventService.registerForEvent(registrationData).subscribe({
      next: (response: RegistrationResponse) => {
        console.log('✅ Registration successful:', response);
        this.showSuccess(response.message || 'Registration successful!');
        this.resetForm();
      },
      error: (err: any) => {
        console.error('❌ Registration failed:', err);
        this.showError('Registration failed. Please try again.');
      }
    });
  }

  resetForm(): void {
    this.name = '';
    this.email = '';
    this.donation = 0;
    this.selectedEventId = null;
    this.selectedEvent = null;
    this.isEventLocked = false;
  }

  showSuccess(message: string): void {
    this.successMessage = message;
    this.errorMessage = '';
    setTimeout(() => {
      this.successMessage = '';
    }, 5000);
  }

  showError(message: string): void {
    this.errorMessage = message;
    this.successMessage = '';
    setTimeout(() => {
      this.errorMessage = '';
    }, 5000);
  }
}