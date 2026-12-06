import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <router-outlet />
    <div class="powered-by">Powered by <strong>AL_NewTech</strong></div>
  `
})
export class AppComponent {}
