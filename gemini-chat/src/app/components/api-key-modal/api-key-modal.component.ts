import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-api-key-modal',
  imports: [FormsModule],
  templateUrl: './api-key-modal.component.html',
  styleUrl: './api-key-modal.component.css'
})
export class ApiKeyModalComponent {
  private readonly userService = inject(UserService);

  readonly isOpen = input<boolean>(false);
  readonly close = output<void>();

  readonly apiKeyInput = signal<string>('');
  readonly modelInput = signal<string>('gemini-3.5-flash-lite');

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.apiKeyInput.set(this.userService.apiKey());
        this.modelInput.set(this.userService.model());
      }
    });
  }

  onSave(): void {
    this.userService.setApiKey(this.apiKeyInput());
    this.userService.setModel(this.modelInput());
    this.close.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.close.emit();
    }
  }
}
