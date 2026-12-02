import { useSyncExternalStore } from 'react';
import type { MouseEvent } from 'react';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  return () => window.removeEventListener('popstate', onChange);
}

function getPage() {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/presentes') return 'gifts';
  if (path === '/convite') return 'invitation';
  return 'wedding';
}

export function useGuestPage() {
  return useSyncExternalStore(subscribe, getPage);
}

export function navigateGuestLink(event: MouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (event.currentTarget.target && event.currentTarget.target !== '_self') return;

  const destination = new URL(event.currentTarget.href);
  if (destination.origin !== window.location.origin) return;

  event.preventDefault();
  if (destination.href === window.location.href) return;
  window.history.pushState(null, '', destination.href);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}
