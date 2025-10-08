import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  
  onImageError(event: any): void {
    console.error('❌ Image failed to load!');
    console.error('Attempted src:', event.target.src);
  }

  onImageLoad(): void {
    console.log('✅ Image loaded successfully!');
  }
}