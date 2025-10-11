import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService, LoginRequest } from '../../../services/admin.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css']
})
export class AdminLoginComponent {
  private adminService = inject(AdminService);
  private router = inject(Router);

  email: string = '';
  password: string = '';
  errorMessage: string = '';

  onSubmit(): void {
    if (!this.email || !this.password) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    const credentials: LoginRequest = {
      email: this.email,
      password: this.password
    };

    console.log('🔐 Attempting login...');

    this.adminService.login(credentials).subscribe({
      next: (response) => {
        console.log('📥 Login response:', response);
        
        if (response.success && response.token && response.admin) {
          console.log('✅ Login successful!');
          
          // Store token and admin info
          localStorage.setItem('adminToken', response.token);
          localStorage.setItem('admin', JSON.stringify(response.admin));
          
          // 🚀 THIS LINE ROUTES TO DASHBOARD!
          this.router.navigate(['/admin-dashboard']);
        } else {
          console.log('❌ Login failed:', response.error);
          this.errorMessage = response.error || 'Login failed';
        }
      },
      error: (err: any) => {
        console.error('❌ Login error:', err);
        this.errorMessage = 'An error occurred. Please try again.';
      }
    });
  }
}