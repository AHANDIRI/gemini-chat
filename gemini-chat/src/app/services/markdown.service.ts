import { Injectable } from '@angular/core';
import { marked, Renderer } from 'marked';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import python from 'highlight.js/lib/languages/python';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import bash from 'highlight.js/lib/languages/bash';
import markdown from 'highlight.js/lib/languages/markdown';
import sql from 'highlight.js/lib/languages/sql';
import java from 'highlight.js/lib/languages/java';
import csharp from 'highlight.js/lib/languages/csharp';
import cpp from 'highlight.js/lib/languages/cpp';

@Injectable({
  providedIn: 'root'
})
export class MarkdownService {
  constructor() {
    this.registerLanguages();
    this.configureMarked();
  }

  private registerLanguages(): void {
    hljs.registerLanguage('javascript', javascript);
    hljs.registerLanguage('js', javascript);
    hljs.registerLanguage('typescript', typescript);
    hljs.registerLanguage('ts', typescript);
    hljs.registerLanguage('python', python);
    hljs.registerLanguage('py', python);
    hljs.registerLanguage('html', xml);
    hljs.registerLanguage('xml', xml);
    hljs.registerLanguage('css', css);
    hljs.registerLanguage('json', json);
    hljs.registerLanguage('bash', bash);
    hljs.registerLanguage('sh', bash);
    hljs.registerLanguage('shell', bash);
    hljs.registerLanguage('markdown', markdown);
    hljs.registerLanguage('md', markdown);
    hljs.registerLanguage('sql', sql);
    hljs.registerLanguage('java', java);
    hljs.registerLanguage('csharp', csharp);
    hljs.registerLanguage('cs', csharp);
    hljs.registerLanguage('cpp', cpp);
    hljs.registerLanguage('c', cpp);
  }

  private configureMarked(): void {
    const renderer = new Renderer();

    renderer.code = ({ text, lang }: { text: string; lang?: string }) => {
      const normalizedLang = (lang || '').trim().toLowerCase();
      const safeLang = normalizedLang && hljs.getLanguage(normalizedLang) ? normalizedLang : '';
      let highlightedCode = '';

      try {
        if (safeLang) {
          highlightedCode = hljs.highlight(text, { language: safeLang, ignoreIllegals: true }).value;
        } else {
          highlightedCode = this.escapeHtml(text);
        }
      } catch {
        highlightedCode = this.escapeHtml(text);
      }

      const displayLang = safeLang || 'code';

      return `
        <div class="code-block-wrapper">
          <div class="code-block-header">
            <span class="code-lang-tag">${displayLang}</span>
            <button type="button" class="copy-code-btn" title="Copier le code">Copier</button>
          </div>
          <pre><code class="hljs language-${displayLang}">${highlightedCode}</code></pre>
        </div>
      `;
    };

    marked.use({
      renderer,
      gfm: true,
      breaks: true
    });
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Converts markdown text into formatted HTML string.
   * Safe to bind to [innerHTML] in Angular without bypassSecurityTrustHtml.
   */
  render(content: string): string {
    if (!content) return '';
    try {
      const parsed = marked.parse(content);
      return typeof parsed === 'string' ? parsed : '';
    } catch (err) {
      console.error('Error parsing markdown', err);
      return this.escapeHtml(content);
    }
  }
}
