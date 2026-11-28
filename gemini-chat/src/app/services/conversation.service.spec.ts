import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ConversationService } from './conversation.service';
import { UserService } from './user.service';

describe('ConversationService', () => {
  let service: ConversationService;
  let userService: UserService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    userService = TestBed.inject(UserService);
    userService.setUser('TestUser');
    service = TestBed.inject(ConversationService);
  });

  it('should create a conversation and save to state', () => {
    const conv = service.createConversation('Discussion Angular');
    expect(conv.title).toBe('Discussion Angular');
    expect(conv.id).toBeTruthy();
    expect(conv.messages.length).toBe(0);

    const found = service.getConversationById(conv.id);
    expect(found).toBeDefined();
    expect(found?.title).toBe('Discussion Angular');
  });

  it('should add messages to a conversation', () => {
    const conv = service.createConversation('Test Chat');
    const userMsg = service.addMessage(conv.id, 'user', 'Bonjour Gemini');
    const modelMsg = service.addMessage(conv.id, 'model', 'Bonjour ! Comment puis-je vous aider ?');

    expect(userMsg).not.toBeNull();
    expect(modelMsg).not.toBeNull();

    const updated = service.getConversationById(conv.id);
    expect(updated?.messages.length).toBe(2);
    expect(updated?.messages[0].role).toBe('user');
    expect(updated?.messages[1].role).toBe('model');
  });

  it('should edit and truncate messages when user resends (Modifier et renvoyer)', () => {
    const conv = service.createConversation('Edit and Resend');
    service.addMessage(conv.id, 'user', 'Premier message');
    service.addMessage(conv.id, 'model', 'Première réponse');
    service.addMessage(conv.id, 'user', 'Deuxième message');
    service.addMessage(conv.id, 'model', 'Deuxième réponse');

    let current = service.getConversationById(conv.id);
    expect(current?.messages.length).toBe(4);

    // Edit the first user message (index 0)
    service.editAndTruncate(conv.id, 0, 'Premier message modifié');

    current = service.getConversationById(conv.id);
    // Should now contain ONLY the edited message at index 0, following messages removed
    expect(current?.messages.length).toBe(1);
    expect(current?.messages[0].content).toBe('Premier message modifié');
  });

  it('should search conversations by title or message content', () => {
    const c1 = service.createConversation('Apprendre Angular');
    service.addMessage(c1.id, 'user', 'Comment fonctionne HttpClient ?');

    const c2 = service.createConversation('Recette de cuisine');
    service.addMessage(c2.id, 'user', 'Donne-moi une recette de gâteau');

    // Search by title keyword
    const titleResults = service.searchConversations('Angular');
    expect(titleResults.length).toBe(1);
    expect(titleResults[0].title).toBe('Apprendre Angular');

    // Search by message content keyword
    const contentResults = service.searchConversations('HttpClient');
    expect(contentResults.length).toBe(1);
    expect(contentResults[0].id).toBe(c1.id);

    // Empty search query returns all
    expect(service.searchConversations('').length).toBe(2);
  });

  it('should rename a conversation', () => {
    const conv = service.createConversation('Ancien Titre');
    service.renameConversation(conv.id, 'Nouveau Titre');

    const updated = service.getConversationById(conv.id);
    expect(updated?.title).toBe('Nouveau Titre');
  });

  it('should delete a conversation', () => {
    const conv = service.createConversation('À supprimer');
    expect(service.getConversationById(conv.id)).toBeDefined();

    service.deleteConversation(conv.id);
    expect(service.getConversationById(conv.id)).toBeUndefined();
  });

  it('should export and import conversations JSON', () => {
    const conv = service.createConversation('Export Test');
    service.addMessage(conv.id, 'user', 'Hello');

    const json = service.exportConversations();
    expect(json).toContain('Export Test');

    // Clear and reimport
    service.deleteConversation(conv.id);
    expect(service.conversations().length).toBe(0);

    const imported = service.importConversations(json);
    expect(imported).toBe(true);
    expect(service.conversations().length).toBe(1);
    expect(service.conversations()[0].title).toBe('Export Test');
  });
});
