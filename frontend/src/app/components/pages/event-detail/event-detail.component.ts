import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { EventService, Event, RegistrationData } from '../../../services/event.service';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './event-detail.component.html',
  styleUrls: ['./event-detail.component.css']
})
export class EventDetailComponent implements OnInit {
  event: Event | null = null;
  loading: boolean = true;
  error: string = '';

  // Registration modal properties
  showRegistrationModal: boolean = false;
  registrationForm = {
    fullName: '',
    email: '',
    userPhone: '',
    numberOfTickets: ''
  };
  registrationError: string = '';
  registrationSuccess: boolean = false;
  isSubmitting: boolean = false;

  constructor(
    private eventService: EventService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadEventDetails();
  }

  loadEventDetails(): void {
    this.route.queryParams.subscribe(params => {
      const eventId = params['id'];

      if (!eventId) {
        this.error = 'No event selected. Please go back and select an event.';
        this.loading = false;
        return;
      }

      this.loading = true;
      this.error = '';

      this.eventService.getEventById(parseInt(eventId)).subscribe({
        next: (event) => {
          this.event = event;
          this.loading = false;
        },
        error: (err) => {
          console.error('Error loading event:', err);
          this.error = 'Failed to load event details. Please try again later.';
          this.loading = false;
        }
      });
    });
  }

  formatDate(dateString: string): string {
    const eventDate = new Date(dateString);
    return eventDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatDateTime(dateString: string, timeString?: string): string {
    const eventDate = new Date(dateString);
    const formattedDate = eventDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    if (timeString) {
      const formattedTime = new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });
      return `${formattedDate} at ${formattedTime}`;
    }

    return formattedDate;
  }

  getTicketPrice(): string {
    if (!this.event) return '0.00';
    const price = parseFloat(String(this.event.ticket_price || '0'));
    return price > 0 ? `$${price.toFixed(2)}` : 'FREE';
  }

  getTicketDescription(): string {
    if (!this.event) return '';
    const price = parseFloat(String(this.event.ticket_price || '0'));
    return price > 0 ? 'Tickets available for purchase' : 'This is a free event - no ticket required';
  }

  getGoalAmount(): string {
    if (!this.event) return '0';
    return (this.event.goal_amount || 0).toLocaleString();
  }

  getRaisedAmount(): string {
    if (!this.event) return '0';
    return (this.event.progress_amount || 0).toLocaleString();
  }

  getProgressPercentage(): number {
    if (!this.event) return 0;
    const goalAmount = this.event.goal_amount || 0;
    const raisedAmount = this.event.progress_amount || 0;
    return goalAmount > 0 ? Math.min((raisedAmount / goalAmount) * 100, 100) : 0;
  }


  // Registration modal methods
  openRegistrationModal(): void {
    this.showRegistrationModal = true;
    this.registrationError = '';
    this.registrationSuccess = false;
  }

  closeRegistrationModal(clickEvent?: any): void {
    if (clickEvent && clickEvent.target !== clickEvent.currentTarget) {
      return;
    }

    this.showRegistrationModal = false;
    this.registrationForm = {
      fullName: '',
      email: '',
      userPhone: '',
      numberOfTickets: ''
    };
    this.registrationError = '';
    this.registrationSuccess = false;
    this.isSubmitting = false;
  }

  validateForm(): boolean {
    if (!this.registrationForm.fullName.trim()) {
      this.registrationError = 'Full name is required';
      return false;
    }
    if (!this.registrationForm.email.trim()) {
      this.registrationError = 'Email address is required';
      return false;
    }
    if (!this.registrationForm.userPhone.trim()) {
      this.registrationError = 'Phone number is required';
      return false;
    }
    if (!this.registrationForm.numberOfTickets) {
      this.registrationError = 'Number of tickets is required';
      return false;
    }

    const ticketCount = parseInt(this.registrationForm.numberOfTickets);
    if (isNaN(ticketCount) || ticketCount < 1 || ticketCount > 10) {
      this.registrationError = 'Number of tickets must be between 1 and 10';
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.registrationForm.email)) {
      this.registrationError = 'Please enter a valid email address';
      return false;
    }

    // Validate phone number format
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    const cleanPhone = this.registrationForm.userPhone.replace(/[\s\-\(\)]/g, '');
    if (!phoneRegex.test(cleanPhone)) {
      this.registrationError = 'Please enter a valid phone number with country code (e.g., +1234567890)';
      return false;
    }

    return true;
  }

  submitRegistration(): void {
    this.registrationError = '';
    this.isSubmitting = true;

    if (!this.validateForm()) {
      this.isSubmitting = false;
      return;
    }

    if (!this.event) {
      this.registrationError = 'Event information not available';
      this.isSubmitting = false;
      return;
    }

    // Prepare registration data
    const registrationData: RegistrationData = {
      event_id: this.event.id,
      user_name: this.registrationForm.fullName,
      user_email: this.registrationForm.email,
      user_phone: this.registrationForm.userPhone,
      tickets_purchased: parseInt(this.registrationForm.numberOfTickets)
    };

    // Call the API
    this.eventService.registerForEvent(registrationData).subscribe({
      next: (response) => {
        this.registrationSuccess = true;
        this.isSubmitting = false;

        // Close form after 3 seconds
        setTimeout(() => {
          this.closeRegistrationModal();
        }, 3000);
      },
      error: (error) => {
        console.error('Registration failed:', error);
        
        // Handle specific error cases
        if (error.status === 409) {
          this.registrationError = 'You have already registered for this event. Each user can only register once per event.';
        } else if (error.status === 404) {
          this.registrationError = 'Event not found or no longer available for registration.';
        } else if (error.status === 400) {
          this.registrationError = error.error?.error || 'Please check your information and try again.';
        } else {
          this.registrationError = error.error?.error || 'Registration failed. Please try again.';
        }
        
        this.isSubmitting = false;
      }
    });
  }
}
