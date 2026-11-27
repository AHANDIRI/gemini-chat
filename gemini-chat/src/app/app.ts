import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { ApiKeyModalComponent } from './components/api-key-modal/api-key-modal.component';
import { UserService } from './services/user.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, ApiKeyModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  readonly userService = inject(UserService);
  private readonly router = inject(Router);

  readonly showApiKeyModal = signal<boolean>(false);

  readonly hasApiKey = computed(() => !!this.userService.apiKey());

  onChangeUser(): void {
    this.router.navigate(['/']);
  }

  openSettings(): void {
    this.showApiKeyModal.set(true);
  }

  closeSettings(): void {
    this.showApiKeyModal.set(false);
  }
}
