import { Routes } from '@angular/router';
import { HomeComponent } from './components/pages/home/home.component';
import { EventDetailComponent } from './components/pages/event-detail/event-detail.component';
import { RegisterComponent } from './components/pages/register/register.component';
import { SearchComponent } from './components/pages/search/search.component';
import { AdminLoginComponent } from './components/pages/admin-login/admin-login.component';
import { AdminDashboardComponent } from './components/pages/admin-dashboard/admin-dashboard.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'events', component: HomeComponent },
  { path: 'event-detail', component: EventDetailComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'search', component: SearchComponent },
  { path: 'admin-login', component: AdminLoginComponent },
  { path: 'admin-dashboard', component: AdminDashboardComponent }, // ✅ Make sure this exists!
  { path: '**', redirectTo: '' }
];