import { formatBRL } from '../../../lib/formatBRL';
import type { OverviewReport } from './adminOverview.types';
import { familyGift, metricGroups, personGift, timestamp } from './overviewReportData';
import { rsvpLabels } from './overviewLabels';

type ReportPerson = OverviewReport['people'][number];

const escapeHtml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function reportHtml(report: OverviewReport, scope: string) {
  const peopleByFamily = new Map<string, ReportPerson[]>();
  for (const person of report.people) {
    const people = peopleByFamily.get(person.familyId);
    if (people) people.push(person);
    else peopleByFamily.set(person.familyId, [person]);
  }
  const metrics = metricGroups(report).map((group) => `<section><h2>${group.title}</h2>
    <dl>${group.metrics.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl></section>`).join('');
  const groups = report.families.map((family) => {
    const people = peopleByFamily.get(family.id) ?? [];
    const rows = people.map((person) => `<tr><td>${escapeHtml(person.name)}</td>
      <td>${person.supplier ? 'Fornecedor' : person.child ? 'Criança' : 'Convidado'}</td>
      <td>${rsvpLabels[person.rsvpStatus]}</td><td>${personGift(person, family)}</td></tr>`).join('');
    return `<section class="family"><h2>${escapeHtml(family.name)}</h2>
      <p>${family.confirmed} de ${family.members} confirmados · ${family.suppliers} fornecedor(es)</p>
      ${familyGift(family) === '—' ? '' : `<p>${familyGift(family)}${family.paidOrders > 0 ? ` · ${formatBRL(family.paidOrderAmount)}` : ''}</p>`}
      ${family.paidOrdersWithoutDonor > 0 ? `<p>Pedidos pagos sem nome individual: ${family.paidOrdersWithoutDonor}</p>` : ''}
      ${rows ? `<table><thead><tr><th>Pessoa</th><th>Tipo</th><th>Presença</th><th>Presente individual</th></tr></thead><tbody>${rows}</tbody></table>` : '<p>Grupo sem pessoas cadastradas.</p>'}</section>`;
  }).join('');

  return `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Relatório do casamento</title>
  <style>
    @page { size: A4 portrait; margin: 15mm; }
    * { box-sizing: border-box; }
    body { margin: 0; color: #284352; font: 10pt/1.45 system-ui, sans-serif; }
    h1, h2 { margin: 0; line-height: 1.2; }
    h1 { font: 28pt/1.1 Georgia, serif; }
    h2 { font-size: 13pt; break-after: avoid; overflow-wrap: anywhere; }
    p { margin: 3pt 0; overflow-wrap: anywhere; }
    header { border-bottom: 1px solid #90a7b7; padding-bottom: 12pt; margin-bottom: 12pt; }
    .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10pt; break-inside: avoid; }
    .summary section { padding: 9pt; border: 1px solid #b7c5cf; border-radius: 4pt; }
    dl { margin: 6pt 0 0; font-size: 8.5pt; }
    dl div { display: flex; justify-content: space-between; gap: 5pt; }
    dd { margin: 0; font-weight: bold; }
    .note { margin: 10pt 0; font-size: 9pt; }
    .family { margin-top: 14pt; padding-top: 7pt; border-top: 1px solid #b7c5cf; }
    .family p { break-after: avoid; }
    table { border-collapse: collapse; width: 100%; table-layout: fixed; margin-top: 4pt; }
    thead { display: table-header-group; }
    tr { break-inside: avoid; }
    th, td { text-align: left; padding: 4pt; border-bottom: 1px solid #dce4e9; overflow-wrap: anywhere; }
    th:first-child { width: 36%; }
  </style><body>
    <header><h1>Relatório do casamento</h1><p>${escapeHtml(report.eventTitle)}</p>
      <p>${escapeHtml(scope)} · ${report.families.length} grupos · ${report.people.length} pessoas · ${timestamp.format(new Date(report.generatedAt))}</p></header>
    <div class="summary">${metrics}</div>
    <p class="note">Pedidos coletivos e pedidos antigos sem nome constam no grupo. A lista identifica a pessoa apenas quando o pedido pago está vinculado ao nome dela.</p>
    ${groups || '<p>Nenhum grupo neste recorte.</p>'}</body></html>`;
}

export function printReport(report: OverviewReport, scope: string) {
  const frame = document.createElement('iframe');
  frame.title = 'Relatório de impressão';
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;bottom:0;right:0';
  frame.srcdoc = reportHtml(report, scope);
  return new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => { frame.remove(); reject(new Error('Print document did not load')); }, 10000);
    frame.addEventListener('load', () => {
      window.clearTimeout(timeout);
      try {
        const preview = frame.contentWindow;
        if (!preview) throw new Error('Print window unavailable');
        const cleanup = window.setTimeout(() => frame.remove(), 5 * 60 * 1000);
        preview.addEventListener('afterprint', () => { window.clearTimeout(cleanup); frame.remove(); }, { once: true });
        preview.print();
        resolve();
      } catch (error) {
        frame.remove();
        reject(error);
      }
    }, { once: true });
    document.body.append(frame);
  });
}
