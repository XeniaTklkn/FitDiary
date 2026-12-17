import { Component, OnInit } from '@angular/core';
import { WorkoutService } from '../../core/services/workout.service';
import { Workout } from '../../core/models/models';

@Component({
  selector: 'app-workout-list',
  standalone: false,
  templateUrl: './workout-list.component.html'
})
export class WorkoutListComponent implements OnInit {
  workouts: Workout[] = []; query = ''; loading = true;
  constructor(private ws: WorkoutService) {}

  ngOnInit(): void { this.load(); }
  load(): void { this.ws.getAll().subscribe(l => { this.workouts = l; this.loading = false; }); }

  get filtered(): Workout[] {
    const q = this.query.trim().toLowerCase();
    return q ? this.workouts.filter(w =>
      w.title.toLowerCase().includes(q) || w.exercises.some(e => e.name.toLowerCase().includes(q))) : this.workouts;
  }

  trackById(_: number, w: Workout): number { return w.id; }

  remove(w: Workout): void {
    if (confirm(`Удалить тренировку «${w.title}»?`)) {
      this.ws.delete(w.id).subscribe(() => this.load());
    }
  }
}
