// services/auth.service.ts
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private router: Router) {}

  // Get JWT token
  getToken(): string | null {
    return localStorage.getItem('adminToken');
  }

  // Check if user is logged in
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // Get admin name
  getAdminName(): string | null {
    return localStorage.getItem('adminName');
  }

  // Logout
  logout(): void {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminId');
    localStorage.removeItem('adminName');
    localStorage.removeItem('adminEmail');
    this.router.navigate(['/admin']);
  }
}