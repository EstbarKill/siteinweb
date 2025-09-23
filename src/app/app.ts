import { Component, signal } from '@angular/core';
import { IndexLogin } from './site-in-web/features/auth/login/index-login/index-login';

@Component({
  selector: 'app-root',
  imports: [IndexLogin],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('siteInWeb');
}
