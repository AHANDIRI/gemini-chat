import { Component, input, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Conversation } from '../../models/conversation.model';

@Component({
  selector: 'app-conversation-card',
  imports: [DatePipe, FormsModule],
  templateUrl: './conversation-card.component.html',
  styleUrl: './conversation-card.component.css'
})
export class ConversationCardComponent {
  readonly conversation = input.required<Conversation>();

  readonly select = output<string>();
  readonly rename = output<{ id: string; title: string }>();
  readonly delete = output<string>();

  readonly isEditing = signal<boolean>(false);
  readonly editTitle = signal<string>('');

  startEditing(event: MouseEvent): void {
    event.stopPropagation();
    this.editTitle.set(this.conversation().title);
    this.isEditing.set(true);
  }

  saveRename(event?: Event): void {
    if (event) event.stopPropagation();
    const newTitle = this.editTitle().trim();
    if (newTitle && newTitle !== this.conversation().title) {
      this.rename.emit({ id: this.conversation().id, title: newTitle });
    }
    this.isEditing.set(false);
  }

  cancelRename(event?: Event): void {
    if (event) event.stopPropagation();
    this.isEditing.set(false);
  }

  onDelete(event: MouseEvent): void {
    event.stopPropagation();
    this.delete.emit(this.conversation().id);
  }

  onCardClick(): void {
    if (!this.isEditing()) {
      this.select.emit(this.conversation().id);
    }
  }
}
