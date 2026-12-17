import { Directive, ElementRef, HostListener, Input } from '@angular/core';

/** Атрибутная директива: подсветка элемента при наведении. */
@Directive({ selector: '[appHighlight]', standalone: false })
export class HighlightDirective {
  @Input('appHighlight') color = '#eef6ff';
  constructor(private el: ElementRef<HTMLElement>) {}
  @HostListener('mouseenter') on() { this.el.nativeElement.style.background = this.color || '#eef6ff'; }
  @HostListener('mouseleave') off() { this.el.nativeElement.style.background = ''; }
}
