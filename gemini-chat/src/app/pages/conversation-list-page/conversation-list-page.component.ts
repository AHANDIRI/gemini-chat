import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ConversationService } from '../../services/conversation.service';
import { UserService } from '../../services/user.service';
import { ConversationCardComponent } from '../../components/conversation-card/conversation-card.component';
import { SearchInputComponent } from '../../components/search-input/search-input.component';

@Component({
  selector: 'app-conversation-list-page',
  imports: [FormsModule, ConversationCardComponent, SearchInputComponent],
  templateUrl: './conversation-list-page.component.html',
  styleUrl: './conversation-list-page.component.css'
})
export class ConversationListPage {
  readonly conversationService = inject(ConversationService);
  readonly userService = inject(UserService);
  private readonly router = inject(Router);

  readonly searchQuery = signal<string>('');
  readonly newConvTitle = signal<string>('');
  readonly showCreateForm = signal<boolean>(false);
  readonly statusMessage = signal<string>('');

  /**
   * Filtered conversations based on search query (matches title or message content).
   */
  readonly filteredConversations = computed(() => {
    return this.conversationService.searchConversations(this.searchQuery());
  });

  onSearch(query: string): void {
    this.searchQuery.set(query);
  }

  toggleCreateForm(): void {
    this.showCreateForm.update(v => !v);
    this.newConvTitle.set('');
  }

  createConversation(): void {
    const title = this.newConvTitle().trim() || 'Nouvelle conversation';
    const conv = this.conversationService.createConversation(title);
    this.newConvTitle.set('');
    this.showCreateForm.set(false);
    this.router.navigate(['/conversations', conv.id]);
  }

  openConversation(id: string): void {
    this.router.navigate(['/conversations', id]);
  }

  onRename(event: { id: string; title: string }): void {
    this.conversationService.renameConversation(event.id, event.title);
  }

  onDelete(id: string): void {
    const confirmed = confirm('Êtes-vous sûr de vouloir supprimer cette conversation ?');
    if (confirmed) {
      this.conversationService.deleteConversation(id);
    }
  }

  exportConversations(): void {
    const json = this.conversationService.exportConversations();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gemini-chat-${this.userService.currentUser()}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.showMessage('Conversations exportées avec succès.');
  }

  triggerImport(): void {
    const input = document.getElementById('importFile') as HTMLInputElement;
    if (input) {
      input.click();
    }
  }

  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const success = this.conversationService.importConversations(content);
      if (success) {
        this.showMessage('Conversations importées avec succès !');
      } else {
        this.showMessage('Échec de l\'importation : format JSON invalide.');
      }
    };
    reader.readAsText(file);
    (event.target as HTMLInputElement).value = '';
  }

  private showMessage(msg: string): void {
    this.statusMessage.set(msg);
    setTimeout(() => this.statusMessage.set(''), 4000);
  }
}
