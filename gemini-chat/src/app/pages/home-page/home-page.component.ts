import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-home-page',
  imports: [FormsModule],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css'
})
export class HomePage {
  readonly userService = inject(UserService);
  private readonly router = inject(Router);

  readonly usernameInput = signal<string>('');
  readonly errorMessage = signal<string>('');

  constructor() {
    const current = this.userService.currentUser();
    if (current) {
      this.usernameInput.set(current);
    }
  }

  onSubmit(): void {
    const name = this.usernameInput().trim();

    if (!name) {
      this.errorMessage.set('Le nom d\'utilisateur est obligatoire.');
      return;
    }

    if (name.length < 2) {
      this.errorMessage.set('Le nom d\'utilisateur doit contenir au moins 2 caractères.');
      return;
    }

    if (name.length > 30) {
      this.errorMessage.set('Le nom d\'utilisateur ne doit pas dépasser 30 caractères.');
      return;
    }

    this.errorMessage.set('');
    this.userService.setUser(name);
    this.router.navigate(['/conversations']);
  }

  goToConversations(): void {
    this.router.navigate(['/conversations']);
  }
}
