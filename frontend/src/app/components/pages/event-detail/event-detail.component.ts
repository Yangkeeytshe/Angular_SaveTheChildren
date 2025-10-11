import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { EventService, Event, RegistrationData } from '../../../services/event.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [CommonModule, RouterModule,FormsModule],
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

  // Registration form properties
  showRegistrationForm: boolean = false;
  registrationForm = {
    fullName: '',
    email: '',
    numberOfTickets: '',
    donation: '',
  };
  registrationError: string = '';
  registrationSuccess: boolean = false;
  isSubmitting: boolean = false;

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

  getTotalAmount(): number {
    if (!this.event) return 0;

    const numberOfTickets = parseInt(this.registrationForm.numberOfTickets || '0');
    const ticketPrice = parseFloat(this.getTicketPrice());
    const donationAmount = parseFloat(this.registrationForm.donation || '0');

    return (numberOfTickets * ticketPrice) + donationAmount;
  }

  // Registration form methods
  openRegistrationForm(): void {
    this.showRegistrationForm = true;
    this.registrationError = '';
    this.registrationSuccess = false;
  }

  closeRegistrationForm(): void {
    this.showRegistrationForm = false;
    this.registrationForm = {
      fullName: '',
      email: '',
      numberOfTickets: '',
      donation: ''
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

    const donationAmount = parseFloat(this.registrationForm.donation);
    if (isNaN(donationAmount) || donationAmount < 0) {
      this.registrationError = 'Donation amount must be a positive number';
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

    // Calculate ticket price and donation
    const numberOfTickets = parseInt(this.registrationForm.numberOfTickets);
    const donationAmount = parseFloat(this.registrationForm.donation) || 0;
    const ticketPrice = this.event.ticket_price || 0;
    const totalTicketPrice = ticketPrice * numberOfTickets;

    // Prepare registration data
    const registrationData: RegistrationData = {
      event_id: this.event.id,
      name: this.registrationForm.fullName,
      email: this.registrationForm.email,
      donation: donationAmount,
      ticket_price: totalTicketPrice
    };

    console.log('Submitting registration:', registrationData);

    // Call the API
    this.eventService.registerForEvent(registrationData).subscribe({
      next: (response) => {
        console.log('Registration successful:', response);
        this.registrationSuccess = true;
        this.isSubmitting = false;

        // Close form after 3 seconds
        setTimeout(() => {
          this.closeRegistrationForm();
        }, 3000);
      },
      error: (error) => {
        console.error('Registration failed:', error);
        this.registrationError = error.error?.error || 'Registration failed. Please try again.';
        this.isSubmitting = false;
      }
    });
  }
}
