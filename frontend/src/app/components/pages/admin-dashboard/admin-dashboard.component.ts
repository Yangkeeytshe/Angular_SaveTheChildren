import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, Event, Registration } from '../../../services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  private adminService = inject(AdminService);
  private router = inject(Router);

  adminName: string = '';
  registrations: Registration[] = [];
  events: Event[] = [];
  showRegistrations = false;
  showEvents = false;
  showEventForm = false;
  loading = false;
  
  // Form data
  eventForm = {
    id: null as number | null,
    name: '',
    location: '',
    date: '',
    time: '',
    description: '',
    ticket_price: 0,
    image: null as File | null
  };
  
  isEditMode = false;
  selectedFile: File | null = null;

  ngOnInit(): void {
    const adminStr = localStorage.getItem('admin');
    if (adminStr) {
      const admin = JSON.parse(adminStr);
      this.adminName = admin.name || 'Admin';
    }
    this.viewEvents(); // Load events by default
  }

  logout(): void {
    // Clear token with the key your guard expects
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    // Navigate to login (matches your guard's redirect path)
    this.router.navigate(['/admin-login']);
  }

  viewRegistrations(): void {
    this.loading = true;
    this.showRegistrations = true;
    this.showEvents = false;
    this.showEventForm = false;

    this.adminService.getRegistrations().subscribe({
      next: (data: Registration[]) => {
        this.registrations = data;
        this.loading = false;
        console.log('✅ Loaded registrations:', data.length);
      },
      error: (err: any) => {
        console.error('❌ Error loading registrations:', err);
        this.loading = false;
        alert('Failed to load registrations');
      }
    });
  }

  viewEvents(): void {
    this.loading = true;
    this.showRegistrations = false;
    this.showEvents = true;
    this.showEventForm = false;

    this.adminService.getEvents().subscribe({
      next: (data: Event[]) => {
        this.events = data;
        this.loading = false;
        console.log('✅ Loaded events:', data.length);
      },
      error: (err: any) => {
        console.error('❌ Error loading events:', err);
        this.loading = false;
        alert('Failed to load events');
      }
    });
  }

  showCreateForm(): void {
    this.isEditMode = false;
    this.showEventForm = true;
    this.showRegistrations = false;
    this.showEvents = false;
    this.resetForm();
  }

  showEditForm(event: Event): void {
    this.isEditMode = true;
    this.showEventForm = true;
    this.showRegistrations = false;
    this.showEvents = false;
    
    this.eventForm = {
      id: event.id,
      name: event.name,
      location: event.location,
      date: event.date ? event.date.split('T')[0] : '',
      time: event.time || '',
      description: event.description || '',
      ticket_price: event.ticket_price || 0,
      image: null
    };
  }

  resetForm(): void {
    this.eventForm = {
      id: null,
      name: '',
      location: '',
      date: '',
      time: '',
      description: '',
      ticket_price: 0,
      image: null
    };
    this.selectedFile = null;
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      console.log('📎 File selected:', file.name);
      console.log('📊 File details:', {
        name: file.name,
        size: file.size,
        type: file.type
      });
    }
  }

  saveEvent(): void {
    if (!this.eventForm.name || !this.eventForm.location || !this.eventForm.date) {
      alert('Please fill in all required fields');
      return;
    }

    console.log('💾 Preparing to save event...');
    console.log('📝 Form data:', this.eventForm);
    console.log('🖼️ Selected file:', this.selectedFile);

    const formData = new FormData();
    formData.append('name', this.eventForm.name);
    formData.append('location', this.eventForm.location);
    formData.append('date', this.eventForm.date);
    formData.append('time', this.eventForm.time);
    formData.append('description', this.eventForm.description);
    formData.append('ticket_price', this.eventForm.ticket_price.toString());
    
    if (this.selectedFile) {
      formData.append('image', this.selectedFile, this.selectedFile.name);
      console.log('✅ Image added to FormData:', this.selectedFile.name);
    } else {
      console.log('ℹ️ No image selected');
    }

    if (this.isEditMode && this.eventForm.id) {
      // Update existing event
      console.log('📝 Updating event ID:', this.eventForm.id);
      this.adminService.updateEvent(this.eventForm.id, formData).subscribe({
        next: (response: any) => {
          console.log('✅ Event updated:', response);
          alert('Event updated successfully!');
          this.viewEvents();
        },
        error: (err: any) => {
          console.error('❌ Error updating event:', err);
          console.error('Error details:', err.error);
          alert('Failed to update event: ' + (err.error?.error || err.message));
        }
      });
    } else {
      // Create new event
      console.log('➕ Creating new event');
      this.adminService.createEvent(formData).subscribe({
        next: (response: any) => {
          console.log('✅ Event created:', response);
          alert('Event created successfully!');
          this.viewEvents();
        },
        error: (err: any) => {
          console.error('❌ Error creating event:', err);
          console.error('Error details:', err.error);
          alert('Failed to create event: ' + (err.error?.error || err.message));
        }
      });
    }
  }

  deleteEvent(id: number): void {
    if (!confirm('Are you sure you want to delete this event?')) {
      return;
    }

    console.log('🗑️ Deleting event ID:', id);
    this.adminService.deleteEvent(id).subscribe({
      next: (response: any) => {
        console.log('✅ Event deleted:', response);
        alert('Event deleted successfully!');
        this.viewEvents();
      },
      error: (err: any) => {
        console.error('❌ Error deleting event:', err);
        console.error('Error details:', err.error);
        alert('Failed to delete event: ' + (err.error?.error || err.message));
      }
    });
  }

  cancelEdit(): void {
    this.viewEvents();
  }
}