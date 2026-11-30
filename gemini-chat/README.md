# Gemini Chat - ChatGPT in Angular 22

Gemini Chat is a single-page web application (SPA) built with Angular 22 that allows users to create conversations and chat with Google's Gemini AI model. The application runs entirely in the browser without any backend or database, persisting user state and conversations in `localStorage` and communicating directly with Google's Gemini REST API via `HttpClient`.

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Quick Start & Setup](#quick-start--setup)
3. [API Key Configuration](#api-key-configuration)
4. [Implemented Features](#implemented-features)
5. [Bonus Features Implemented](#bonus-features-implemented)
6. [Third-Party Libraries](#third-party-libraries)
7. [Security & Sanitization](#security--sanitization)
8. [Testing](#testing)
9. [Architecture & Project Structure](#architecture--project-structure)

---

## Prerequisites
- **Node.js** >= 18.x (tested on v24.15.0)
- **npm** >= 9.x
- An API Key for Google Gemini (get one free at [Google AI Studio](https://aistudio.google.com/apikey))

---

## Quick Start & Setup

1. **Navigate to the project folder**:
   ```bash
   cd gemini-chat
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure the Gemini API Key**:
   Create your local environment file by copying the provided example:
   ```bash
   cp src/environments/environment.example.ts src/environments/environment.ts
   ```
   Open `src/environments/environment.ts` and set your key:
   ```typescript
   export const environment = {
     production: false,
     geminiApiKey: 'AIzaSyYourActualKeyHere',
     geminiModel: 'gemini-2.5-flash',
   };
   ```
   *(Note: You can also enter or update your API key directly in the web UI at runtime using the "Configurer Clé API" button in the header.)*

4. **Run the development server**:
   ```bash
   npm start
   # or
   npx ng serve
   ```
   Open your browser and navigate to `http://localhost:4200/`.

---

## API Key Configuration

In accordance with strict security rules and assignment criteria:
- **The API key is never committed to Git.**
- `src/environments/environment.ts` and `src/environments/environment.development.ts` are listed in `.gitignore`.
- An example template without credentials is provided in `src/environments/environment.example.ts`.
- **Runtime Configuration**: If you prefer not to edit source code, you can click on the **"Configurer Clé API"** badge in the header inside the browser. It allows you to enter your Gemini API key and select your preferred model (`gemini-2.5-flash`, `gemini-1.5-flash`, `gemini-1.5-pro`), stored securely in your browser's `localStorage`.

---

## Implemented Features

### 1. Username & Authentication (/ route)
- Validated form on first visit: required, length between 2 and 30 characters.
- Current username is stored in browser `localStorage` and displayed in the navigation header.
- Users can switch or change username at any time.
- Each username has its own dedicated conversations.
- Unknown routes redirect to `/`. Unauthenticated access to conversation pages is guarded by `authGuard` and redirects to `/`.

### 2. Views & Navigation
- `/` : `HomePage` (welcome, username input and validation).
- `/conversations` : `ConversationListPage` (conversation list and cross-conversation search).
- `/conversations/:id` : `ConversationPage` (active conversation view and chat interface).
- Functional router guards (`authGuard`) and wildcard fallback redirect.

### 3. Conversations Management
- Create a new conversation with a custom title.
- Sorted list displaying creation date (most recent first), title, and message count.
- Open any conversation to view and continue chat.

### 4. AI Dialogue (Google Gemini)
- Send message through validated form (empty messages refused).
- Submits conversation history in the `contents` array (`role: 'user' | 'model'` and `parts: [{ text }]`).
- REST call: `POST https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent` with `x-goog-api-key` header using `HttpClient`.
- Loading indicator displayed while waiting ("Gemini réfléchit...").
- Submit button disabled while waiting.
- Clear error messages in case of API failure (invalid key, rate limit, network failure).
- Visual distinction between user messages (green badge, aligned) and Gemini responses (purple star badge, dark bubble).

### 5. Formatted Markdown & Monospace Code Blocks with Copy
- Gemini responses formatted in Markdown (headings, lists, bold text, links, blockquotes, tables).
- Code blocks rendered with monospace typography and syntax highlighting.
- Built-in **"Copier"** button on every code block that copies the snippet directly to clipboard.
- **Strict adherence to security**: **`bypassSecurityTrustHtml` is never used**. Angular's built-in DomSanitizer remains fully active against code injection.

### 6. Edit and Resend ("Modifier et renvoyer")
- Users can edit any previous user message.
- Resending replaces subsequent messages with the new Gemini response and truncated history.

### 7. Keyword Search
- **Global search** on `/conversations`: filters conversations matching the query in either the conversation title OR message contents (e.g., searching "Angular" finds all conversations mentioning Angular).
- **Internal search** on `/conversations/:id`: filters messages within the open conversation.

### 8. Persistence
- All conversations, messages, username, and settings persist across page reloads via `localStorage`.

---

## Bonus Features Implemented

1. **Export & Import Conversations (JSON)**:
   - Export all conversations for the current user into a downloadable JSON file.
   - Import previously exported JSON backup file with instant data restoration.
2. **Rename and Delete Conversations**:
   - Inline rename option directly on conversation cards.
   - Delete conversation with confirmation dialog.
3. **Comprehensive Unit Testing Suite**:
   - 30 unit tests running on Vitest (`npm test`).
4. **Dynamic API Key & Model Selector Modal**:
   - UI configuration modal accessible from the header without touching source files.
5. **Modern Dark Theme UI**:
   - Responsive ChatGPT-like dark interface with clear visual hierarchy.

---

## Third-Party Libraries

In accordance with project guidelines, the following libraries are used:
- **`marked`** (v17.0.3): Fast, lightweight Markdown parser to parse Gemini markdown responses into HTML tokens.
- **`highlight.js`** (v11.11.1): Modular syntax highlighter for code blocks with support for JavaScript, TypeScript, Python, HTML/XML, CSS, JSON, Bash, SQL, Java, C#, C++, Markdown.
- **`vitest`** (v5.1.1): Modern unit testing framework natively integrated with Angular 22.

---

## Security & Sanitization

- **No `bypassSecurityTrustHtml`**: We preserve Angular's default HTML sanitizer to protect against XSS and code injection from external AI responses.
- **API Key Isolation**: `.gitignore` prevents secret leaks to version control.

---

## Testing

Run unit tests:
```bash
npm test
```
Or for a single run without watch mode:
```bash
npm test -- --watch=false
```
All 30 unit tests cover:
- `UserService`: username validation, login/logout, API key management.
- `ConversationService`: creation, messaging, history truncation, search, rename, delete, import/export.
- `MarkdownService`: typography, code blocks with copy buttons, tables, sanitization.
- `SearchInputComponent`: input and output event emission.
- `HomePage`: username length and required validation rules.
- `GeminiService`: HTTP headers, REST endpoints, history payload formatting.
- `App`: initialization and navbar rendering.

---

## Architecture & Project Structure

```
gemini-chat/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── api-key-modal/          # Settings modal for API key and model selection
│   │   │   ├── conversation-card/      # Reusable conversation card (inputs/outputs)
│   │   │   ├── message-input/          # Validated input form with submit
│   │   │   ├── message-item/           # Message bubble with markdown & copy button
│   │   │   ├── navbar/                 # Header navbar with user and status
│   │   │   └── search-input/           # Reusable search bar component
│   │   ├── guards/
│   │   │   └── auth.guard.ts           # Route guard protecting private routes
│   │   ├── models/
│   │   │   ├── conversation.model.ts   # Strongly-typed Conversation interface
│   │   │   ├── gemini.model.ts         # Strictly-typed Gemini API interfaces
│   │   │   └── message.model.ts        # Strongly-typed Message interface (role: 'user' | 'model')
│   │   ├── pages/
│   │   │   ├── home-page/              # Route '/' (Username entry & validation)
│   │   │   ├── conversation-list-page/ # Route '/conversations' (List & global search)
│   │   │   └── conversation-page/      # Route '/conversations/:id' (Chat & local search)
│   │   ├── services/
│   │   │   ├── conversation.service.ts # State & persistence for conversations
│   │   │   ├── gemini.service.ts       # REST client for Google Gemini API
│   │   │   ├── markdown.service.ts     # Markdown parser & code syntax highlighting
│   │   │   └── user.service.ts         # User session & API settings
│   │   ├── app.config.ts               # Application config (provideHttpClient, provideRouter)
│   │   ├── app.routes.ts               # Router configuration
│   │   ├── app.ts                      # Main root component
│   │   ├── app.html
│   │   └── app.css
│   ├── environments/
│   │   ├── environment.example.ts      # Template without credentials (committed)
│   │   └── environment.ts              # Local environment (git-ignored)
│   ├── styles.css                      # Global dark theme & markdown styling
│   └── main.ts                         # Angular bootstrap
├── angular.json
├── package.json
└── README.md
```
