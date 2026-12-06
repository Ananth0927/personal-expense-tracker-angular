import { Component, Input } from '@angular/core';
import { ShellComponent } from '../pages/shell/shell.component';

@Component({
  selector: 'app-page-shell',
  standalone: true,
  imports: [ShellComponent],
  template: `<app-shell><ng-content /></app-shell>`
})
export class PageShellComponent {
  @Input() title = '';
}
