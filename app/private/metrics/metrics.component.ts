import { inject, Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MetricService } from '../../core/services/metric.service';
import { Metric } from '../../core/models/models';

@Component({
  selector: 'app-metrics',
  standalone: false,
  templateUrl: './metrics.component.html'
})
export class MetricsComponent implements OnInit {
  private fb = inject(FormBuilder);
  metrics: Metric[] = [];
  editingId: number | null = null;

  form = this.fb.nonNullable.group({
    date: [new Date().toISOString().slice(0, 10), Validators.required],
    weight: [70, [Validators.required, Validators.min(20), Validators.max(400)]],
    bodyFat: [15, [Validators.required, Validators.min(0), Validators.max(70)]],
    pulse: [60, [Validators.required, Validators.min(30), Validators.max(220)]]
  });

  constructor(private ms: MetricService) {}

  ngOnInit(): void { this.load(); }
  load(): void { this.ms.getAll().subscribe(l => this.metrics = l); }

  diff(i: number): number { return i ? +(this.metrics[i].weight - this.metrics[i - 1].weight).toFixed(1) : 0; }

  save(): void {
    const v = this.form.getRawValue();
    const req = this.editingId
      ? this.ms.update({ ...this.metrics.find(m => m.id === this.editingId)!, ...v })
      : this.ms.create(v);
    req.subscribe(() => { this.reset(); this.load(); });
  }

  edit(m: Metric): void {
    this.editingId = m.id;
    this.form.patchValue({ date: m.date, weight: m.weight, bodyFat: m.bodyFat, pulse: m.pulse });
  }

  remove(m: Metric): void {
    if (confirm('Удалить замер?')) { this.ms.delete(m.id).subscribe(() => this.load()); }
  }

  reset(): void { this.editingId = null; this.form.reset({ date: new Date().toISOString().slice(0, 10), weight: 70, bodyFat: 15, pulse: 60 }); }
}
