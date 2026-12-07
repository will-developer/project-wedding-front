import { useEffect, useId, useRef, useState } from 'react';
import { FileSpreadsheet, Printer, X } from 'lucide-react';
import { isAxiosError } from 'axios';
import { ModalDialog } from '../../../components/ui/ModalDialog';
import { getOverviewReport } from './adminOverview.api';
import type { FamilyFilters } from './adminOverview.types';
import styles from './AdminOverview.module.css';

const formats = [
  { id: 'pdf', icon: Printer, label: 'PDF', description: 'Relatório nominal para imprimir ou salvar em PDF.' },
  { id: 'csv', icon: FileSpreadsheet, label: 'Planilha CSV', description: 'Uma linha por pessoa para filtrar no Excel.' },
] as const;

const loadExporters = {
  pdf: async () => (await import('./printOverviewReport')).printReport,
  csv: async () => (await import('./downloadOverviewCsv')).downloadReportCsv,
};

interface OverviewExportDialogProps {
  eventId: string;
  filters: FamilyFilters;
  onClose: () => void;
  onAccessDenied: (status: 401 | 403) => void;
}

export function OverviewExportDialog({ eventId, filters, onClose, onAccessDenied }: OverviewExportDialogProps) {
  const title = useId();
  const hasFilters = Boolean(filters.search.trim() || filters.supplierOnly || filters.rsvp !== 'ALL' || filters.gift !== 'ALL');
  const [useFilters, setUseFilters] = useState(hasFilters);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function exportReport(format: typeof formats[number]['id']) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError('');
    try {
      const selection = useFilters ? { search: filters.search, gift: filters.gift, rsvp: filters.rsvp, supplierOnly: filters.supplierOnly }
        : { search: '', gift: 'ALL', rsvp: 'ALL', supplierOnly: false } as const;
      const [report, exportFile] = await Promise.all([
        getOverviewReport(eventId, selection, controller.signal), loadExporters[format](),
      ]);
      if (controller.signal.aborted) return;
      const scope = useFilters ? 'Grupos dos filtros atuais' : 'Todos os grupos';
      await exportFile(report, scope);
      if (!controller.signal.aborted) onClose();
    } catch (cause) {
      if (controller.signal.aborted) return;
      const status = isAxiosError(cause) ? cause.response?.status : undefined;
      if (status === 401 || status === 403) onAccessDenied(status);
      else setError('Não foi possível gerar o relatório. Tente novamente.');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return <ModalDialog className={styles.dialog} aria-labelledby={title}
    onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <header className={styles.dialogHeader}>
      <h2 id={title}>Exportar relatório</h2>
      <button type="button" aria-label="Fechar exportação" onClick={onClose}><X size={19} aria-hidden="true" /></button>
    </header>
    <div className={styles.dialogBody} aria-busy={pending}>
      {hasFilters && <label className={styles.exportScope}>
        <input type="checkbox" checked={useFilters} disabled={pending} onChange={(event) => setUseFilters(event.target.checked)} />
        Exportar todos os grupos dos filtros atuais
      </label>}
      <div className={styles.exportOptions}>
        {formats.map(({ id, icon: Icon, label, description }) =>
          <button type="button" key={id} disabled={pending} onClick={() => void exportReport(id)}>
            <Icon size={21} aria-hidden="true" />
            <span><strong>{label}</strong><small>{description}</small></span>
          </button>)}
      </div>
      {pending && <p role="status">Gerando relatório…</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  </ModalDialog>;
}
