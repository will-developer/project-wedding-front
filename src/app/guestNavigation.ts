import { useSyncExternalStore } from 'react';
import type { MouseEvent } from 'react';
import { navigateInternalLink, subscribeToHistory } from './browserNavigation';

function getPage() {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/presentes') return 'gifts';
  if (path === '/convite') return 'invitation';
  return 'wedding';
}

export function useGuestPage() {
  return useSyncExternalStore(subscribeToHistory, getPage);
}

export function navigateGuestLink(event: MouseEvent<HTMLAnchorElement>) {
  navigateInternalLink(event);
}
