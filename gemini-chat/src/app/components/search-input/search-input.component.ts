import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-input',
  imports: [FormsModule],
  templateUrl: './search-input.component.html',
  styleUrl: './search-input.component.css'
})
export class SearchInputComponent {
  readonly placeholder = input<string>('');
  readonly search = output<string>();

  readonly query = signal<string>('');

  onInput(value: string): void {
    this.query.set(value);
    this.search.emit(value);
  }

  clear(): void {
    this.query.set('');
    this.search.emit('');
  }
}
