import type { RsvpStatus } from './adminOverview.types';

export const rsvpLabels: Record<RsvpStatus, string> = {
  pending: 'Pendente', confirmed: 'Confirmado', declined: 'Recusado', expired: 'Expirado',
};
