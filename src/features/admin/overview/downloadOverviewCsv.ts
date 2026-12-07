import type { OverviewReport } from './adminOverview.types';
import { familyGift, personGift } from './overviewReportData';
import { rsvpLabels } from './overviewLabels';

const filenameDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' });

function csvCell(value: string | number) {
  if (typeof value === 'number') return String(value);
  const safe = /^[\s]*[=+@-]|^[\t\r\n]/u.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function reportCsv(report: OverviewReport) {
  const families = new Map(report.families.map((family) => [family.id, family]));
  const headers = ['Grupo', 'Pessoa', 'Tipo', 'Faixa', 'Presença', 'Presente individual', 'Pedidos pagos da pessoa', 'Presente do grupo'];
  const rows = report.people.flatMap((person) => {
    const family = families.get(person.familyId);
    return family ? [[family.name, person.name, person.supplier ? 'Fornecedor' : 'Convidado',
      person.child ? 'Criança' : 'Adulto', rsvpLabels[person.rsvpStatus], personGift(person, family), person.paidOrders, familyGift(family)]] : [];
  });
  return '\uFEFF' + [headers, ...rows].map((row) => row.map(csvCell).join(';')).join('\r\n');
}

export function downloadReportCsv(report: OverviewReport) {
  const blob = new Blob([reportCsv(report)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `relatorio-casamento-${filenameDate.format(new Date(report.generatedAt))}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
