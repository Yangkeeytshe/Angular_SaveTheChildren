import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, Event, Registration, Category, DashboardStats } from '../../../services/admin.service';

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
  categories: Category[] = [];
  dashboardStats: DashboardStats | null = null;

  // View states
  showDashboard = true;
  showRegistrations = false;
  showEvents = false;
  showEventForm = false;
  showCategories = false;
  showCategoryForm = false;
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
    category_id: null as number | null,
    goal_amount: 0,
    status: 'active'
  };

  categoryForm = {
    id: null as number | null,
    name: '',
    description: ''
  };

  isEditMode = false;
  isCategoryEditMode = false;

  ngOnInit(): void {
    const adminStr = localStorage.getItem('admin');
    if (adminStr) {
      const admin = JSON.parse(adminStr);
      this.adminName = admin.name || 'Admin';
    } else {
      this.adminName = 'Admin';
    }

    this.loadDashboardStats();
    this.loadCategories();
  }

  private formatTimeForInput(time: string): string {
    if (!time || time.trim() === '') {
      return '00:00';
    }
    if (time.length > 5) {
      return time.substring(0, 5);
    }
    return time;
  }


  showEditForm(event: Event): void {
    this.isEditMode = true;
    this.showEventForm = true;
    this.showDashboard = false;
    this.showRegistrations = false;
    this.showEvents = false;
    this.showCategories = false;
    this.showCategoryForm = false;

    this.eventForm = {
      id: event.id,
      name: event.name,
      location: event.location,
      date: event.date ? event.date.split('T')[0] : '',
      time: this.formatTimeForInput(event.time),
      description: event.description || '',
      ticket_price: event.ticket_price || 0,
      category_id: event.category_id || null,
      goal_amount: event.goal_amount || 0,
      status: event.status || 'active'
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
      category_id: null,
      goal_amount: 0,
      status: 'active'
    };
  }


  saveEvent(): void {
    if (!this.eventForm.name || !this.eventForm.location || !this.eventForm.date) {
      alert('Please fill in all required fields');
      return;
    }

    const timeValue = this.formatTimeForInput(this.eventForm.time);

    const eventData = {
      name: this.eventForm.name,
      location: this.eventForm.location,
      date: this.eventForm.date,
      time: timeValue,
      description: this.eventForm.description,
      ticket_price: this.eventForm.ticket_price,
      category_id: this.eventForm.category_id,
      goal_amount: this.eventForm.goal_amount,
      status: this.eventForm.status
    };

    if (this.isEditMode && this.eventForm.id) {
      this.adminService.updateEvent(this.eventForm.id, eventData).subscribe({
        next: (response: any) => {
          alert('Event updated successfully!');
          this.viewEvents();
        },
        error: (err: any) => {
          alert('Failed to update event: ' + (err.error?.error || err.message));
        }
      });
    } else {
      this.adminService.createEvent(eventData).subscribe({
        next: (response: any) => {
          alert('Event created successfully!');
          this.viewEvents();
        },
        error: (err: any) => {
          alert('Failed to create event: ' + (err.error?.error || err.message));
        }
      });
    }
  }

  deleteEvent(id: number): void {
    if (!confirm('Are you sure you want to delete this event?')) return;

    this.adminService.deleteEvent(id).subscribe({
      next: () => {
        alert('Event deleted successfully!');
        this.viewEvents();
      },
      error: (err: any) => {
        alert('Failed to delete event: ' + (err.error?.error || err.message));
      }
    });
  }

  cancelEdit(): void {
    this.viewEvents();
  }

  loadDashboardStats(): void {
    this.loading = true;
    this.adminService.getDashboardStats().subscribe({
      next: (stats: DashboardStats) => {
        this.dashboardStats = stats;
        this.loading = false;
      },
      error: (err: any) => {
        this.loading = false;
      }
    });
  }

  showDashboardView(): void {
    this.showDashboard = true;
    this.showRegistrations = false;
    this.showEvents = false;
    this.showEventForm = false;
    this.showCategories = false;
    this.showCategoryForm = false;
    this.loadDashboardStats();
  }

  loadCategories(): void {
    this.adminService.getCategories().subscribe({
      next: (categories: Category[]) => {
        this.categories = categories;
      },
      error: (err: any) => {
        // Silent fail for categories
      }
    });
  }

  viewCategories(): void {
    this.loading = true;
    this.showCategories = true;
    this.showDashboard = false;
    this.showRegistrations = false;
    this.showEvents = false;
    this.showEventForm = false;
    this.showCategoryForm = false;

    this.adminService.getCategories().subscribe({
      next: (categories: Category[]) => {
        this.categories = categories;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading categories:', err);
        this.loading = false;
        alert('Failed to load categories');
      }
    });
  }

  showCreateCategoryForm(): void {
    this.isCategoryEditMode = false;
    this.showCategoryForm = true;
    this.showCategories = false;
    this.resetCategoryForm();
  }

  showEditCategoryForm(category: Category): void {
    this.isCategoryEditMode = true;
    this.showCategoryForm = true;
    this.showCategories = false;

    this.categoryForm = {
      id: category.id,
      name: category.name,
      description: category.description || ''
    };
  }

  resetCategoryForm(): void {
    this.categoryForm = {
      id: null,
      name: '',
      description: ''
    };
  }

  saveCategory(): void {
    if (!this.categoryForm.name.trim()) {
      alert('Category name is required');
      return;
    }

    const categoryData = {
      name: this.categoryForm.name.trim(),
      description: this.categoryForm.description.trim() || undefined
    };

    if (this.isCategoryEditMode && this.categoryForm.id) {
      this.adminService.updateCategory(this.categoryForm.id, categoryData).subscribe({
        next: (response: any) => {
          alert('Category updated successfully!');
          this.viewCategories();
        },
        error: (err: any) => {
          alert('Failed to update category: ' + (err.error?.error || err.message));
        }
      });
    } else {
      this.adminService.createCategory(categoryData).subscribe({
        next: (response: any) => {
          alert('Category created successfully!');
          this.viewCategories();
        },
        error: (err: any) => {
          alert('Failed to create category: ' + (err.error?.error || err.message));
        }
      });
    }
  }

  deleteCategory(id: number): void {
    if (!confirm('Are you sure you want to delete this category?')) return;

    this.adminService.deleteCategory(id).subscribe({
      next: () => {
        alert('Category deleted successfully!');
        this.viewCategories();
      },
      error: (err: any) => {
        alert('Failed to delete category: ' + (err.error?.error || err.message));
      }
    });
  }

  cancelCategoryEdit(): void {
    this.viewCategories();
  }

  deleteRegistration(id: number): void {
    if (!confirm('Are you sure you want to delete this registration?')) return;

    this.adminService.deleteRegistration(id).subscribe({
      next: () => {
        alert('Registration deleted successfully!');
        this.viewRegistrations();
      },
      error: (err: any) => {
        alert('Failed to delete registration: ' + (err.error?.error || err.message));
      }
    });
  }

  viewRegistrations(): void {
    this.loading = true;
    this.showRegistrations = true;
    this.showDashboard = false;
    this.showEvents = false;
    this.showEventForm = false;
    this.showCategories = false;
    this.showCategoryForm = false;

    this.adminService.getRegistrations().subscribe({
      next: (data: Registration[]) => {
        this.registrations = data || [];
        this.loading = false;
      },
      error: (err: any) => {
        this.loading = false;
        alert('Failed to load registrations.');
      }
    });
  }

  viewEvents(): void {
    this.loading = true;
    this.showRegistrations = false;
    this.showDashboard = false;
    this.showEvents = true;
    this.showEventForm = false;
    this.showCategories = false;
    this.showCategoryForm = false;

    this.adminService.getEvents().subscribe({
      next: (data: Event[]) => {
        this.events = data;
        this.loading = false;
      },
      error: (err: any) => {
        this.loading = false;
        alert('Failed to load events');
      }
    });
  }

  showCreateForm(): void {
    this.isEditMode = false;
    this.showEventForm = true;
    this.showDashboard = false;
    this.showRegistrations = false;
    this.showEvents = false;
    this.showCategories = false;
    this.showCategoryForm = false;
    this.resetForm();
  }
}
