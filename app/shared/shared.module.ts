import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HighlightDirective } from './highlight.directive';
import { DurationPipe } from './duration.pipe';

@NgModule({
  declarations: [HighlightDirective, DurationPipe],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  exports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, HighlightDirective, DurationPipe]
})
export class SharedModule {}
