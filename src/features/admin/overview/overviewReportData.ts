import type { OverviewReport } from './adminOverview.types';

type ReportFamily = OverviewReport['families'][number];
type ReportPerson = OverviewReport['people'][number];

export const timestamp = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });

export function familyGift(family: ReportFamily) {
  if (family.paidOrders > 0) return 'Presente confirmado';
  if (family.members > 0 && family.members === family.suppliers) return '—';
  return family.pendingOrders > 0 ? 'Pagamento pendente' : 'Sem presente confirmado';
}

export function personGift(person: ReportPerson, family: ReportFamily) {
  if (person.paidOrders > 0) return 'Presente confirmado';
  if (person.supplier) return '—';
  return family.paidOrdersWithoutDonor > 0 ? 'Sem atribuição individual' : 'Sem presente identificado';
}

export function metricGroups({ families, people }: OverviewReport) {
  const eligible = families.filter((family) => family.members === 0 || family.suppliers < family.members);
  return [
    { title: 'Presença', metrics: [
      ['Confirmados', people.filter((person) => person.rsvpStatus === 'confirmed').length],
      ['Pendentes', people.filter((person) => person.rsvpStatus === 'pending').length],
      ['Recusados', people.filter((person) => person.rsvpStatus === 'declined').length],
      ['Expirados', people.filter((person) => person.rsvpStatus === 'expired').length],
    ] },
    { title: 'Fornecedores', metrics: [
      ['Cadastrados', people.filter((person) => person.supplier).length],
      ['Confirmados', people.filter((person) => person.supplier && person.rsvpStatus === 'confirmed').length],
      ['Sem presença confirmada', people.filter((person) => person.supplier && person.rsvpStatus !== 'confirmed').length],
    ] },
    { title: 'Presentes', metrics: [
      ['Famílias com presente', families.filter((family) => family.paidOrders > 0).length],
      ['Famílias sem presente confirmado', eligible.filter((family) => !family.paidOrders).length],
      ['Pessoas identificadas', people.filter((person) => person.paidOrders > 0).length],
      ['Pedidos sem nome individual', families.reduce((total, family) => total + family.paidOrdersWithoutDonor, 0)],
    ] },
  ];
}
