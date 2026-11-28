import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { MarkdownService } from './markdown.service';

describe('MarkdownService', () => {
  let service: MarkdownService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MarkdownService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should format bold and headings in markdown', () => {
    const raw = '# Titre Principal\n\nVoici un texte en **gras**.';
    const html = service.render(raw);

    expect(html).toContain('<h1');
    expect(html).toContain('Titre Principal');
    expect(html).toContain('<strong>gras</strong>');
  });

  it('should format code blocks with copy button and language tag', () => {
    const codeMd = '```typescript\nconst message: string = "hello";\n```';
    const html = service.render(codeMd);

    expect(html).toContain('class="code-block-wrapper"');
    expect(html).toContain('class="copy-code-btn"');
    expect(html).toContain('typescript');
  });

  it('should format markdown tables', () => {
    const tableMd = `
| Colonne 1 | Colonne 2 |
|-----------|-----------|
| Valeur A  | Valeur B  |
`;
    const html = service.render(tableMd);

    expect(html).toContain('<table>');
    expect(html).toContain('<th>Colonne 1</th>');
    expect(html).toContain('<td>Valeur A</td>');
  });

  it('should safely handle empty or null strings', () => {
    expect(service.render('')).toBe('');
  });
});
