import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { WorkoutService } from '../../core/services/workout.service';
import { MetricService } from '../../core/services/metric.service';
import { Metric, Workout } from '../../core/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  loading = true;
  workouts: Workout[] = []; metrics: Metric[] = [];
  points: { x: number; y: number }[] = [];

  constructor(private ws: WorkoutService, private ms: MetricService) {}

  ngOnInit(): void {
    forkJoin([this.ws.getAll(), this.ms.getAll()]).subscribe(([w, m]) => {
      this.workouts = w; this.metrics = m; this.buildChart(); this.loading = false;
    });
  }

  get totalMinutes(): number { return this.workouts.reduce((s, w) => s + w.duration, 0); }
  get lastWeight(): number | null { return this.metrics.length ? this.metrics[this.metrics.length - 1].weight : null; }
  get weightDelta(): number {
    if (this.metrics.length < 2) { return 0; }
    return +(this.metrics[this.metrics.length - 1].weight - this.metrics[0].weight).toFixed(1);
  }
  get polyline(): string { return this.points.map(p => `${p.x},${p.y}`).join(' '); }

  private buildChart(): void {
    const ws = this.metrics.map(m => m.weight);
    if (ws.length < 2) { this.points = []; return; }
    const min = Math.min(...ws), max = Math.max(...ws), range = max - min || 1;
    this.points = ws.map((w, i) => ({
      x: 10 + (i * 280) / (ws.length - 1),
      y: 90 - ((w - min) / range) * 80
    }));
  }
}
