import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { PrivateLayoutComponent } from './layout/private-layout.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { WorkoutListComponent } from './workouts/workout-list.component';
import { WorkoutFormComponent } from './workouts/workout-form.component';
import { MetricsComponent } from './metrics/metrics.component';
import { authChildGuard, adminGuard } from '../core/guards/auth.guard';
import { AdminComponent } from './admin/admin.component';

const routes: Routes = [{
  path: '', component: PrivateLayoutComponent, canActivateChild: [authChildGuard],
  children: [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'dashboard', component: DashboardComponent },
    { path: 'workouts', component: WorkoutListComponent },
    { path: 'workouts/new', component: WorkoutFormComponent },
    { path: 'workouts/:id/edit', component: WorkoutFormComponent },
    { path: 'metrics', component: MetricsComponent },
    { path: 'admin', component: AdminComponent, canActivate: [adminGuard] }
  ]
}];

@NgModule({
  declarations: [PrivateLayoutComponent, DashboardComponent, WorkoutListComponent, WorkoutFormComponent, MetricsComponent, AdminComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class PrivateModule {}
