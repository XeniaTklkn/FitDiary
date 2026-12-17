import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html'
})
export class HomeComponent {
  features = [
    { title: 'Дневник', text: 'Добавляйте, редактируйте и удаляйте тренировки с упражнениями.' },
    { title: 'Показатели', text: 'Вес, процент жира и пульс по датам.' },
    { title: 'Прогресс', text: 'Статистика и график изменения веса на панели.' }
  ];
}
