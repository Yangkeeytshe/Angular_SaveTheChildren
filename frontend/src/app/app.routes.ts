import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { EventDetailComponent } from './pages/event-detail/event-detail.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'event-detail', component: EventDetailComponent },
  { path: 'events', component: HomeComponent }, // or your events list component
  { path: '**', redirectTo: '' }
];