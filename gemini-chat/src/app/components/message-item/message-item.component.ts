import { Component, computed, inject, input, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Message } from '../../models/message.model';
import { MarkdownService } from '../../services/markdown.service';

@Component({
  selector: 'app-message-item',
  imports: [DatePipe, FormsModule],
  templateUrl: './message-item.component.html',
  styleUrl: './message-item.component.css'
})
export class MessageItemComponent {
  private readonly markdownService = inject(MarkdownService);

  readonly message = input.required<Message>();
  readonly index = input.required<number>();
  readonly canEdit = input<boolean>(true);

  readonly edit = output<{ index: number; newContent: string }>();

  readonly isEditing = signal<boolean>(false);
  readonly editText = signal<string>('');

  readonly renderedHtml = computed(() => {
    return this.markdownService.render(this.message().content);
  });

  startEditing(): void {
    this.editText.set(this.message().content);
    this.isEditing.set(true);
  }

  cancelEditing(): void {
    this.isEditing.set(false);
  }

  saveEdit(): void {
    const trimmed = this.editText().trim();
    if (trimmed && trimmed !== this.message().content) {
      this.edit.emit({ index: this.index(), newContent: trimmed });
    }
    this.isEditing.set(false);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.saveEdit();
    }
  }

  /**
   * Delegated click listener to handle the "Copier" button inside code blocks.
   */
  onContentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target && target.classList.contains('copy-code-btn')) {
      const wrapper = target.closest('.code-block-wrapper');
      const codeElement = wrapper?.querySelector('pre code');
      if (codeElement) {
        const textToCopy = codeElement.textContent || '';
        navigator.clipboard.writeText(textToCopy).then(() => {
          const originalText = target.textContent;
          target.textContent = 'Copié !';
          target.classList.add('copied');
          setTimeout(() => {
            target.textContent = originalText;
            target.classList.remove('copied');
          }, 2000);
        });
      }
    }
  }
}
