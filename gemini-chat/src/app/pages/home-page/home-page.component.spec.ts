import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomePage } from './home-page.component';
import { UserService } from '../../services/user.service';

describe('HomePage', () => {
  let userService: UserService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([
          { path: 'conversations', component: class {} }
        ])
      ]
    }).compileComponents();

    userService = TestBed.inject(UserService);
  });

  it('should create and render template', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should update usernameInput when typing in input field', async () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    await fixture.whenStable();

    const inputEl = fixture.nativeElement.querySelector('input#username') as HTMLInputElement;
    inputEl.value = 'Alice';
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.usernameInput()).toBe('Alice');

    fixture.componentInstance.onSubmit();
    expect(fixture.componentInstance.errorMessage()).toBe('');
    expect(userService.currentUser()).toBe('Alice');
    expect(userService.isLoggedIn()).toBe(true);
  });

  it('should reject empty username', () => {
    const fixture = TestBed.createComponent(HomePage);
    const component = fixture.componentInstance;

    component.usernameInput.set('   ');
    component.onSubmit();

    expect(component.errorMessage()).toContain('obligatoire');
    expect(userService.isLoggedIn()).toBe(false);
  });

  it('should reject username shorter than 2 characters', () => {
    const fixture = TestBed.createComponent(HomePage);
    const component = fixture.componentInstance;

    component.usernameInput.set('A');
    component.onSubmit();

    expect(component.errorMessage()).toContain('au moins 2 caractères');
    expect(userService.isLoggedIn()).toBe(false);
  });

  it('should reject username longer than 30 characters', () => {
    const fixture = TestBed.createComponent(HomePage);
    const component = fixture.componentInstance;

    component.usernameInput.set('A'.repeat(31));
    component.onSubmit();

    expect(component.errorMessage()).toContain('ne doit pas dépasser 30 caractères');
    expect(userService.isLoggedIn()).toBe(false);
  });

  it('should accept valid username and update UserService', () => {
    const fixture = TestBed.createComponent(HomePage);
    const component = fixture.componentInstance;

    component.usernameInput.set('Alice');
    component.onSubmit();

    expect(component.errorMessage()).toBe('');
    expect(userService.currentUser()).toBe('Alice');
    expect(userService.isLoggedIn()).toBe(true);
  });
});
