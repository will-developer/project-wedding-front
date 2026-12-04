import { useSyncExternalStore } from 'react';
import { subscribeToHistory } from '../../app/browserNavigation';

export const adminSections = [
  { id: 'event', path: 'evento', label: 'Seu evento' },
  { id: 'overview', path: 'visao-geral', label: 'Visão geral' },
  { id: 'guests', path: 'convidados', label: 'Convidados' },
  { id: 'categories', path: 'categorias', label: 'Categorias' },
  { id: 'gifts', path: 'presentes', label: 'Presentes' },
] as const;

export type AdminSection = typeof adminSections[number]['id'];

function getAdminSection() {
  const pathname = window.location.pathname.replace(/\/+$/, '');
  const path = pathname === '/admin' ? window.location.hash.slice(1) : pathname.slice('/admin/'.length);
  return adminSections.find((section) => section.path === path) ?? adminSections[0];
}

export function useAdminSection() {
  return useSyncExternalStore(subscribeToHistory, getAdminSection);
}
