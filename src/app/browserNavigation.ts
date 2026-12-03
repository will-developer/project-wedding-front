import type { MouseEvent } from 'react';

export function subscribeToHistory(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener('hashchange', onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener('hashchange', onChange);
  };
}

export function navigateInternalLink(event: MouseEvent<HTMLAnchorElement>, canNavigate?: () => boolean) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (event.currentTarget.target && event.currentTarget.target !== '_self') return;

  const destination = new URL(event.currentTarget.href);
  if (destination.origin !== window.location.origin) return;

  event.preventDefault();
  if (destination.href === window.location.href || (canNavigate && !canNavigate())) return;
  window.history.pushState(null, '', destination.href);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}
