import { inject, Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ExerciseSet, Workout } from '../../core/models/models';
import { WorkoutService } from '../../core/services/workout.service';

const CATALOG = ['Жим лёжа', 'Приседания', 'Становая тяга', 'Подтягивания', 'Отжимания',
  'Жим стоя', 'Тяга штанги в наклоне', 'Выпады', 'Планка', 'Бег', 'Скручивания', 'Подъём на бицепс'];

@Component({
  selector: 'app-workout-form',
  standalone: false,
  templateUrl: './workout-form.component.html'
})
export class WorkoutFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  id: number | null = null;
  private loaded?: Workout;
  types = ['Силовая', 'Кардио', 'Растяжка', 'Функциональная', 'Другое'];
  exerciseQuery = new FormControl('');

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    date: [new Date().toISOString().slice(0, 10), Validators.required],
    type: ['Силовая'],
    duration: [60, [Validators.required, Validators.min(1), Validators.max(600)]],
    notes: [''],
    exercises: this.fb.array<any>([])
  });

  constructor(private ws: WorkoutService,
              private route: ActivatedRoute, private router: Router) {}

  get exercises(): FormArray { return this.form.controls.exercises as FormArray; }

  get suggestions(): string[] {
    const q = (this.exerciseQuery.value ?? '').trim().toLowerCase();
    return q ? CATALOG.filter(c => c.toLowerCase().includes(q)) : [];
  }
  get canCreate(): boolean {
    const q = (this.exerciseQuery.value ?? '').trim().toLowerCase();
    return !!q && !CATALOG.some(c => c.toLowerCase() === q);
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = +id;
      this.ws.getById(this.id).subscribe({
        next: w => {
          this.loaded = w;
          this.form.patchValue({ title: w.title, date: w.date, type: w.type, duration: w.duration, notes: w.notes });
          w.exercises.forEach(e => this.addExercise(e.name, e.sets, e.reps, e.weight, false));
        },
        error: () => this.router.navigate(['/app/workouts'])
      });
    }
  }

  addExercise(name: string, sets = 3, reps = 10, weight = 0, clear = true): void {
    this.exercises.push(this.fb.nonNullable.group({ name, sets, reps, weight }));
    if (clear) { this.exerciseQuery.setValue(''); }
  }

  save(): void {
    const v = this.form.getRawValue();
    const data = { title: v.title, date: v.date, type: v.type, duration: v.duration, notes: v.notes, exercises: v.exercises as ExerciseSet[] };
    const req = this.id
      ? this.ws.update({ ...this.loaded!, ...data })
      : this.ws.create(data);
    req.subscribe(() => this.router.navigate(['/app/workouts']));
  }
}
