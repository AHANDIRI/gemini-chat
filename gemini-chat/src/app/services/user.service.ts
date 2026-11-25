import { Injectable, computed, signal } from '@angular/core';
import { environment } from '../../environments/environment';

const USER_STORAGE_KEY = 'gemini_chat_user';
const API_KEY_STORAGE_KEY = 'gemini_chat_api_key';
const MODEL_STORAGE_KEY = 'gemini_chat_model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  readonly currentUser = signal<string | null>(this.loadUser());
  readonly isLoggedIn = computed(() => !!this.currentUser());

  readonly apiKey = signal<string>(this.loadApiKey());
  readonly model = signal<string>(this.loadModel());

  private loadUser(): string | null {
    try {
      const stored = localStorage.getItem(USER_STORAGE_KEY);
      return stored && stored.trim() ? stored.trim() : null;
    } catch {
      return null;
    }
  }

  private loadApiKey(): string {
    try {
      const stored = localStorage.getItem(API_KEY_STORAGE_KEY);
      if (stored && stored.trim()) {
        return stored.trim();
      }
    } catch {
      // ignore
    }
    return environment.geminiApiKey || '';
  }

  private loadModel(): string {
    try {
      const stored = localStorage.getItem(MODEL_STORAGE_KEY);
      if (stored && stored.trim()) {
        const clean = stored.trim();
        if (
          clean === 'gemini-2.5-flash' ||
          clean === 'gemini-1.5-flash' ||
          clean === 'gemini-1.5-pro' ||
          clean === 'gemini-3.8-flash' ||
          clean === 'gemini-3-flash'
        ) {
          localStorage.setItem(MODEL_STORAGE_KEY, 'gemini-3.5-flash-lite');
          return 'gemini-3.5-flash-lite';
        }
        return clean;
      }
    } catch {
      // ignore
    }
    return environment.geminiModel || 'gemini-3.5-flash-lite';
  }

  setUser(username: string): void {
    const cleanName = username.trim();
    if (cleanName) {
      localStorage.setItem(USER_STORAGE_KEY, cleanName);
      this.currentUser.set(cleanName);
    }
  }

  clearUser(): void {
    localStorage.removeItem(USER_STORAGE_KEY);
    this.currentUser.set(null);
  }

  setApiKey(key: string): void {
    const cleanKey = key.trim();
    if (cleanKey) {
      localStorage.setItem(API_KEY_STORAGE_KEY, cleanKey);
    } else {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
    }
    this.apiKey.set(cleanKey);
  }

  setModel(model: string): void {
    const cleanModel = model.trim();
    if (cleanModel) {
      localStorage.setItem(MODEL_STORAGE_KEY, cleanModel);
      this.model.set(cleanModel);
    }
  }
}
