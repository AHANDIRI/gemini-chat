import {
  Component,
  ElementRef,
  ViewChild,
  computed,
  inject,
  signal,
  effect
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ConversationService } from '../../services/conversation.service';
import { GeminiService } from '../../services/gemini.service';
import { UserService } from '../../services/user.service';
import { MessageItemComponent } from '../../components/message-item/message-item.component';
import { MessageInputComponent } from '../../components/message-input/message-input.component';
import { SearchInputComponent } from '../../components/search-input/search-input.component';
import { ApiKeyModalComponent } from '../../components/api-key-modal/api-key-modal.component';

@Component({
  selector: 'app-conversation-page',
  imports: [
    RouterLink,
    MessageItemComponent,
    MessageInputComponent,
    SearchInputComponent,
    ApiKeyModalComponent
  ],
  templateUrl: './conversation-page.component.html',
  styleUrl: './conversation-page.component.css'
})
export class ConversationPage {
  @ViewChild('messagesContainer') private messagesContainer?: ElementRef<HTMLDivElement>;

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly conversationService = inject(ConversationService);
  private readonly geminiService = inject(GeminiService);
  readonly userService = inject(UserService);

  readonly conversationId = signal<string>('');
  readonly internalSearch = signal<string>('');
  readonly isLoading = signal<boolean>(false);
  readonly errorMessage = signal<string>('');
  readonly showApiKeyModal = signal<boolean>(false);

  /**
   * The active conversation object.
   */
  readonly conversation = computed(() => {
    const id = this.conversationId();
    if (!id) return undefined;
    return this.conversationService.getConversationById(id);
  });

  /**
   * Filtered messages based on internal search query.
   */
  readonly displayedMessages = computed(() => {
    const conv = this.conversation();
    if (!conv) return [];
    const query = this.internalSearch().trim().toLowerCase();
    if (!query) return conv.messages;
    return conv.messages.filter(msg =>
      msg.content.toLowerCase().includes(query)
    );
  });

  constructor() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.conversationId.set(id);
      }
    });

    // Scroll to bottom when new messages arrive or loading changes
    effect(() => {
      // depend on messages count and loading state
      const count = this.conversation()?.messages.length;
      const loading = this.isLoading();
      if (count !== undefined || loading) {
        setTimeout(() => this.scrollToBottom(), 50);
      }
    });
  }

  scrollToBottom(): void {
    if (this.messagesContainer) {
      const el = this.messagesContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    }
  }

  onInternalSearch(query: string): void {
    this.internalSearch.set(query);
  }

  /**
   * Sends a new user message to Gemini.
   */
  onSendMessage(text: string): void {
    const conv = this.conversation();
    if (!conv || this.isLoading()) return;

    this.errorMessage.set('');

    // 1. Add user message to conversation
    const added = this.conversationService.addMessage(conv.id, 'user', text);
    if (!added) return;

    // 2. Prepare history and call Gemini
    this.isLoading.set(true);
    const updatedConv = this.conversationService.getConversationById(conv.id);
    const messagesToSend = updatedConv ? updatedConv.messages : [...conv.messages, added];

    this.geminiService.generateResponse(messagesToSend).subscribe({
      next: (responseContent) => {
        this.conversationService.addMessage(conv.id, 'model', responseContent);
        this.isLoading.set(false);
      },
      error: (err: Error) => {
        this.errorMessage.set(err.message || 'Une erreur est survenue lors de la réponse de Gemini.');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Modifier et renvoyer:
   * Edits message at given index, removes all following messages,
   * then calls Gemini with truncated history to generate new response.
   */
  onEditMessage(event: { index: number; newContent: string }): void {
    const conv = this.conversation();
    if (!conv || this.isLoading()) return;

    this.errorMessage.set('');

    // 1. Truncate following messages and replace edited content
    this.conversationService.editAndTruncate(conv.id, event.index, event.newContent);

    // 2. Call Gemini with truncated history up to this message
    this.isLoading.set(true);
    const updatedConv = this.conversationService.getConversationById(conv.id);
    if (!updatedConv) {
      this.isLoading.set(false);
      return;
    }

    this.geminiService.generateResponse(updatedConv.messages).subscribe({
      next: (responseContent) => {
        this.conversationService.addMessage(conv.id, 'model', responseContent);
        this.isLoading.set(false);
      },
      error: (err: Error) => {
        this.errorMessage.set(err.message || 'Une erreur est survenue lors du renvoi.');
        this.isLoading.set(false);
      }
    });
  }

  retryLastMessage(): void {
    const conv = this.conversation();
    if (!conv || this.isLoading() || conv.messages.length === 0) return;

    this.errorMessage.set('');
    this.isLoading.set(true);

    this.geminiService.generateResponse(conv.messages).subscribe({
      next: (responseContent) => {
        this.conversationService.addMessage(conv.id, 'model', responseContent);
        this.isLoading.set(false);
      },
      error: (err: Error) => {
        this.errorMessage.set(err.message || 'Une erreur est survenue lors de la réponse de Gemini.');
        this.isLoading.set(false);
      }
    });
  }

  switchToModel(model: string): void {
    this.userService.setModel(model);
    this.retryLastMessage();
  }

  openSettings(): void {
    this.showApiKeyModal.set(true);
  }

  closeSettings(): void {
    this.showApiKeyModal.set(false);
    if (this.userService.apiKey() && this.errorMessage().includes('Clé API Gemini manquante')) {
      this.errorMessage.set('');
    }
  }
}
