import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-message-input',
  imports: [FormsModule],
  templateUrl: './message-input.component.html',
  styleUrl: './message-input.component.css'
})
export class MessageInputComponent {
  readonly disabled = input<boolean>(false);
  readonly placeholder = input<string>('');

  readonly send = output<string>();

  readonly text = signal<string>('');

  canSend(): boolean {
    return !this.disabled() && this.text().trim().length > 0;
  }

  onSubmit(): void {
    const trimmed = this.text().trim();
    if (trimmed && !this.disabled()) {
      this.send.emit(trimmed);
      this.text.set('');
    }
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.onSubmit();
    }
  }
}
