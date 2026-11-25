import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Conversation } from '../models/conversation.model';
import { Message, MessageRole } from '../models/message.model';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class ConversationService {
  private readonly userService = inject(UserService);

  /**
   * Raw list of conversations for current user.
   */
  readonly conversations = signal<Conversation[]>([]);

  /**
   * Conversations sorted with the most recent first.
   */
  readonly sortedConversations = computed(() => {
    return [...this.conversations()].sort((a, b) => b.updatedAt - a.updatedAt);
  });

  constructor() {
    // Whenever the logged-in user changes, reload their conversations
    effect(() => {
      const user = this.userService.currentUser();
      if (user) {
        this.loadConversations(user);
      } else {
        this.conversations.set([]);
      }
    });
  }

  private getStorageKey(user: string): string {
    return `gemini_chat_conversations_${user}`;
  }

  private loadConversations(user: string): void {
    try {
      const data = localStorage.getItem(this.getStorageKey(user));
      if (data) {
        const parsed = JSON.parse(data) as Conversation[];
        if (Array.isArray(parsed)) {
          this.conversations.set(parsed);
          return;
        }
      }
    } catch (err) {
      console.error('Failed to load conversations from localStorage', err);
    }
    this.conversations.set([]);
  }

  private saveConversations(): void {
    const user = this.userService.currentUser();
    if (!user) return;
    try {
      localStorage.setItem(this.getStorageKey(user), JSON.stringify(this.conversations()));
    } catch (err) {
      console.error('Failed to save conversations to localStorage', err);
    }
  }

  createConversation(title: string): Conversation {
    const trimmedTitle = title.trim() || 'Nouvelle conversation';
    const now = Date.now();
    const newConv: Conversation = {
      id: `conv_${now}_${Math.random().toString(36).substring(2, 9)}`,
      title: trimmedTitle,
      createdAt: now,
      updatedAt: now,
      messages: []
    };

    this.conversations.update(list => [newConv, ...list]);
    this.saveConversations();
    return newConv;
  }

  getConversationById(id: string): Conversation | undefined {
    return this.conversations().find(c => c.id === id);
  }

  addMessage(conversationId: string, role: MessageRole, content: string): Message | null {
    const now = Date.now();
    const newMessage: Message = {
      id: `msg_${now}_${Math.random().toString(36).substring(2, 9)}`,
      role,
      content,
      timestamp: now
    };

    let added = false;
    this.conversations.update(list =>
      list.map(conv => {
        if (conv.id === conversationId) {
          added = true;
          return {
            ...conv,
            updatedAt: now,
            messages: [...conv.messages, newMessage]
          };
        }
        return conv;
      })
    );

    if (added) {
      this.saveConversations();
      return newMessage;
    }
    return null;
  }

  /**
   * Used for "Modifier et renvoyer":
   * Replaces the content of message at messageIndex,
   * and removes all following messages (which will be replaced by new response).
   */
  editAndTruncate(conversationId: string, messageIndex: number, newContent: string): void {
    const now = Date.now();
    this.conversations.update(list =>
      list.map(conv => {
        if (conv.id === conversationId) {
          const updatedMessages = conv.messages.slice(0, messageIndex + 1);
          if (updatedMessages[messageIndex]) {
            updatedMessages[messageIndex] = {
              ...updatedMessages[messageIndex],
              content: newContent,
              timestamp: now
            };
          }
          return {
            ...conv,
            updatedAt: now,
            messages: updatedMessages
          };
        }
        return conv;
      })
    );
    this.saveConversations();
  }

  renameConversation(id: string, newTitle: string): void {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    this.conversations.update(list =>
      list.map(conv => (conv.id === id ? { ...conv, title: trimmed } : conv))
    );
    this.saveConversations();
  }

  deleteConversation(id: string): void {
    this.conversations.update(list => list.filter(conv => conv.id !== id));
    this.saveConversations();
  }

  /**
   * Search across all conversations:
   * Matches title OR any message content.
   */
  searchConversations(query: string): Conversation[] {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return this.sortedConversations();
    }
    return this.sortedConversations().filter(conv => {
      const matchTitle = conv.title.toLowerCase().includes(trimmed);
      const matchMessage = conv.messages.some(msg =>
        msg.content.toLowerCase().includes(trimmed)
      );
      return matchTitle || matchMessage;
    });
  }

  /**
   * Search messages within a specific conversation.
   */
  searchMessagesInConversation(conversationId: string, query: string): Message[] {
    const conv = this.getConversationById(conversationId);
    if (!conv) return [];
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return conv.messages;
    return conv.messages.filter(msg =>
      msg.content.toLowerCase().includes(trimmed)
    );
  }

  /**
   * Bonus: export conversations to JSON string.
   */
  exportConversations(): string {
    return JSON.stringify(this.conversations(), null, 2);
  }

  /**
   * Bonus: import conversations from JSON string.
   */
  importConversations(jsonData: string): boolean {
    try {
      const parsed = JSON.parse(jsonData) as Conversation[];
      if (Array.isArray(parsed) && parsed.every(c => c.id && c.title && Array.isArray(c.messages))) {
        // Merge without duplicate IDs
        const current = this.conversations();
        const existingIds = new Set(current.map(c => c.id));
        const toAdd = parsed.filter(c => !existingIds.has(c.id));
        this.conversations.set([...toAdd, ...current]);
        this.saveConversations();
        return true;
      }
    } catch (err) {
      console.error('Failed to parse imported conversations', err);
    }
    return false;
  }
}
