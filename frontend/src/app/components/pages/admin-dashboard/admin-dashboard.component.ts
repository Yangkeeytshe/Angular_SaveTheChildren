import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  private router = inject(Router);
  adminName: string = '';

  ngOnInit(): void {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      this.router.navigate(['/admin-login']);
      return;
    }
    this.adminName = localStorage.getItem('adminName') || 'Admin';
  }

  logout(): void {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminName');
    this.router.navigate(['/admin-login']);
  }
}