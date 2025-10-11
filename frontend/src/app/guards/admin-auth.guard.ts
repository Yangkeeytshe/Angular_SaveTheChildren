import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AdminAuthGuard implements CanActivate {

  constructor(private router: Router) {}

  canActivate(): boolean {
    const token = localStorage.getItem('adminToken');

    if (token) {
      // ✅ Token found, allow access
      return true;
    } else {
      // ❌ No token found, redirect to login
      alert('Access denied. Please log in first.');
      this.router.navigate(['/admin-login']);
      return false;
    }
  }
}
