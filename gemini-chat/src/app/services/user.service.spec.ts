import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start without a user when localStorage is empty', () => {
    expect(service.currentUser()).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
  });

  it('should set and persist username', () => {
    service.setUser('Alice');
    expect(service.currentUser()).toBe('Alice');
    expect(service.isLoggedIn()).toBe(true);
    expect(localStorage.getItem('gemini_chat_user')).toBe('Alice');
  });

  it('should clear user on logout', () => {
    service.setUser('Bob');
    expect(service.isLoggedIn()).toBe(true);

    service.clearUser();
    expect(service.currentUser()).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
    expect(localStorage.getItem('gemini_chat_user')).toBeNull();
  });

  it('should store and update API key', () => {
    service.setApiKey('AIzaSyTestKey123');
    expect(service.apiKey()).toBe('AIzaSyTestKey123');
    expect(localStorage.getItem('gemini_chat_api_key')).toBe('AIzaSyTestKey123');

    service.setApiKey('');
    expect(service.apiKey()).toBe('');
  });
});
