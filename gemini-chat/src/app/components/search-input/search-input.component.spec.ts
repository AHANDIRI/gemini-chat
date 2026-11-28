import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { SearchInputComponent } from './search-input.component';

describe('SearchInputComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchInputComponent]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(SearchInputComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should emit search event on input', () => {
    const fixture = TestBed.createComponent(SearchInputComponent);
    const component = fixture.componentInstance;

    let emitted = '';
    component.search.subscribe((val: string) => {
      emitted = val;
    });

    component.onInput('Angular');
    expect(component.query()).toBe('Angular');
    expect(emitted).toBe('Angular');
  });

  it('should clear search and emit empty string', () => {
    const fixture = TestBed.createComponent(SearchInputComponent);
    const component = fixture.componentInstance;

    let emitted = 'initial';
    component.search.subscribe((val: string) => {
      emitted = val;
    });

    component.onInput('Test');
    component.clear();
    expect(component.query()).toBe('');
    expect(emitted).toBe('');
  });
});
