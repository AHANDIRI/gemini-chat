import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { GeminiService } from './gemini.service';
import { UserService } from './user.service';
import { Message } from '../models/message.model';

describe('GeminiService', () => {
  let service: GeminiService;
  let httpTesting: HttpTestingController;
  let userService: UserService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(GeminiService);
    httpTesting = TestBed.inject(HttpTestingController);
    userService = TestBed.inject(UserService);
    userService.setApiKey('AIzaSyDummyTestKey');
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should format history properly into Gemini content parts', () => {
    const messages: Message[] = [
      { id: '1', role: 'user', content: 'Hello', timestamp: 123 },
      { id: '2', role: 'model', content: 'World', timestamp: 124 }
    ];

    const formatted = service.formatHistory(messages);
    expect(formatted.length).toBe(2);
    expect(formatted[0]).toEqual({ role: 'user', parts: [{ text: 'Hello' }] });
    expect(formatted[1]).toEqual({ role: 'model', parts: [{ text: 'World' }] });
  });

  it('should call generateContent endpoint with headers and return response text', () => {
    const messages: Message[] = [
      { id: '1', role: 'user', content: 'Test prompt', timestamp: 100 }
    ];

    service.generateResponse(messages).subscribe({
      next: (reply) => {
        expect(reply).toBe('Gemini AI reply');
      }
    });

    const req = httpTesting.expectOne((r) => r.url.includes(':generateContent'));
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('x-goog-api-key')).toBe('AIzaSyDummyTestKey');
    expect(req.request.body.contents[0].parts[0].text).toBe('Test prompt');

    req.flush({
      candidates: [
        {
          content: {
            role: 'model',
            parts: [{ text: 'Gemini AI reply' }]
          }
        }
      ]
    });
  });

  it('should throw an error when API key is missing', () => {
    userService.setApiKey('');
    const messages: Message[] = [
      { id: '1', role: 'user', content: 'Test', timestamp: 100 }
    ];

    service.generateResponse(messages).subscribe({
      next: () => {
        expect.unreachable('Should have failed');
      },
      error: (err: Error) => {
        expect(err.message).toContain('manquante');
      }
    });
  });
});
