import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css']
})
export class AdminLoginComponent {
  private http = inject(HttpClient);
  private router = inject(Router);

  email: string = '';
  password: string = '';
  errorMessage: string = '';

  onSubmit(): void {
    this.errorMessage = '';

    if (!this.email || !this.password) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    console.log('Sending to: http://localhost:3000/api/admin/login');
    console.log('Email:', this.email);

    this.http.post<any>('http://localhost:3000/api/admin/login', {
      email: this.email,
      password: this.password
    }).subscribe({
      next: (data) => {
        console.log('Response:', data);
        
        if (data.success) {
          console.log('Login successful!');
          localStorage.setItem('adminToken', data.token);
          localStorage.setItem('adminName', data.admin.name);
          console.log('Navigating to dashboard...');
          this.router.navigate(['/admin-dashboard']);
        } else {
          console.log('Login failed:', data.error);
          this.errorMessage = data.error;
        }
      },
      error: (err) => {
        console.error('HTTP Error:', err);
        this.errorMessage = 'Cannot connect to server. Make sure it is running on port 3000.';
      }
    });
  }
}