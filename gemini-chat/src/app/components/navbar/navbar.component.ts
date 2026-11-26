import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {
  readonly username = input<string | null>(null);
  readonly apiKeyConfigured = input<boolean>(false);

  readonly changeUser = output<void>();
  readonly openSettings = output<void>();
}
