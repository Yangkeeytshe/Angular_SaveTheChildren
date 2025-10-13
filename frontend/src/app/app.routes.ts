import { Routes } from '@angular/router';
import { HomeComponent } from './components/pages/home/home.component';
import { EventDetailComponent } from './components/pages/event-detail/event-detail.component';
import { AdminDashboardComponent } from './components/pages/admin-dashboard/admin-dashboard.component';
import { SearchComponent } from './components/pages/search/search';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'events', component: HomeComponent },
  { path: 'search', component: SearchComponent },
  { path: 'event-detail', component: EventDetailComponent },
  {
    path: 'admin-dashboard',
    component: AdminDashboardComponent,
  },
  { path: '**', redirectTo: '' }
];
