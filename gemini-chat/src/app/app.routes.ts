import { Routes } from '@angular/router';
import { HomePage } from './pages/home-page/home-page.component';
import { ConversationListPage } from './pages/conversation-list-page/conversation-list-page.component';
import { ConversationPage } from './pages/conversation-page/conversation-page.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: HomePage
  },
  {
    path: 'conversations',
    component: ConversationListPage,
    canActivate: [authGuard]
  },
  {
    path: 'conversations/:id',
    component: ConversationPage,
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
