import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { GeminiContent, GeminiGenerateContentRequest, GeminiGenerateContentResponse } from '../models/gemini.model';
import { Message } from '../models/message.model';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private readonly http = inject(HttpClient);
  private readonly userService = inject(UserService);

  private readonly baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models';

  /**
   * Transforms internal messages into Gemini contents array.
   */
  formatHistory(messages: Message[]): GeminiContent[] {
    return messages.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.content }]
    }));
  }

  /**
   * Internal helper to call generateContent for a specific model.
   */
  private callGenerateContent(messages: Message[], apiKey: string, model: string): Observable<string> {
    const url = `${this.baseUrl}/${model}:generateContent`;
    const contents = this.formatHistory(messages);
    const body: GeminiGenerateContentRequest = { contents };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    });

    return this.http.post<GeminiGenerateContentResponse>(url, body, { headers }).pipe(
      map(response => {
        const candidate = response.candidates?.[0];
        const text = candidate?.content?.parts?.[0]?.text;
        if (typeof text === 'string') {
          return text;
        }
        throw new Error('Réponse vide reçue de Gemini.');
      })
    );
  }

  /**
   * Calls Gemini REST API generateContent with automatic fallback.
   */
  generateResponse(messages: Message[]): Observable<string> {
    const apiKey = this.userService.apiKey();
    if (!apiKey) {
      return throwError(() => new Error('Clé API Gemini manquante. Veuillez renseigner votre clé API.'));
    }

    const preferredModel = this.userService.model() || 'gemini-3.5-flash-lite';
    const fallbackModel = preferredModel === 'gemini-3.5-flash-lite' ? 'gemini-3-flash-preview' : 'gemini-3.5-flash-lite';

    return this.callGenerateContent(messages, apiKey, preferredModel).pipe(
      catchError((err: unknown) => {
        // If preferred model is temporarily overloaded (503 / 429), seamlessly try the fallback model!
        if (err instanceof HttpErrorResponse && (err.status === 503 || err.status === 429)) {
          return this.callGenerateContent(messages, apiKey, fallbackModel);
        }
        return throwError(() => err);
      }),
      catchError((error: unknown) => {
        let errorMessage = 'Erreur lors de la communication avec Gemini.';
        if (error instanceof HttpErrorResponse) {
          if (error.status === 400) {
            errorMessage = error.error?.error?.message || 'Requête invalide (vérifiez le format ou les paramètres).';
          } else if (error.status === 403 || error.status === 401) {
            errorMessage = 'Clé API invalide ou non autorisée. Veuillez vérifier votre clé sur Google AI Studio.';
          } else if (error.status === 429) {
            errorMessage = 'Quota dépassé pour l\'API Gemini (rate limit). Veuillez patienter quelques instants.';
          } else if (error.status === 503) {
            errorMessage = 'Les serveurs de Google sont temporairement saturés. Veuillez cliquer sur Réessayer dans un instant.';
          } else if (error.status === 0) {
            errorMessage = 'Impossible de contacter l\'API Gemini. Vérifiez votre connexion Internet.';
          } else {
            errorMessage = error.error?.error?.message || `Erreur serveur Gemini (${error.status}).`;
          }
        } else if (error instanceof Error) {
          errorMessage = error.message;
        }
        return throwError(() => new Error(errorMessage));
      })
    );
  }
}
