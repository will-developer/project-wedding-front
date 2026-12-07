import { useCallback, useState } from 'react';
import type { MouseEvent } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { AdminSectionHeader } from '../../../components/ui/AdminSectionHeader';
import { getOverview } from './adminOverview.api';
import type { FamilyFilters } from './adminOverview.types';
import { FamilyExplorer, FamilyOverviewDialog } from './FamilyExplorer';
import type { SelectedFamily } from './FamilyExplorer';
import { OverviewOperations, OverviewSummary } from './OverviewSummary';
import { OverviewExportDialog } from './OverviewExportDialog';
import { useOverviewResource } from './useOverviewResource';
import styles from './AdminOverview.module.css';

const defaultFilters: FamilyFilters = { search: '', gift: 'ALL', rsvp: 'ALL', supplierOnly: false, page: 0 };
const updatedTime = new Intl.DateTimeFormat('pt-BR', { timeStyle: 'short', timeZone: 'America/Sao_Paulo' });

interface AdminOverviewProps {
  eventId: string;
  onAccessDenied: (status: 401 | 403) => void;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export function AdminOverview({ eventId, onAccessDenied, onNavigate }: AdminOverviewProps) {
  const [refresh, setRefresh] = useState(0);
  const [filters, setFilters] = useState(defaultFilters);
  const [family, setFamily] = useState<SelectedFamily | null>(null);
  const [exporting, setExporting] = useState(false);
  const load = useCallback((signal: AbortSignal) => getOverview(eventId, signal), [eventId]);
  const result = useOverviewResource(load, onAccessDenied, refresh);

  function openFamily(id: string, name: string) {
    setFamily({ id, name });
  }

  function filterFromSummary(next: Partial<FamilyFilters>) {
    setFilters({ ...defaultFilters, ...next });
    const heading = document.getElementById('overview-families');
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start' });
  }

  return <div className={styles.overview}>
    <AdminSectionHeader id="admin-section-title" title="Visão geral"
      action={<div className={styles.refresh}>
        {result.status === 'ready' && <time dateTime={result.data.updatedAt}>Atualizado às {updatedTime.format(new Date(result.data.updatedAt))}</time>}
        <div className={styles.overviewActions}>
          <button type="button" disabled={result.status === 'loading'} onClick={() => setRefresh((value) => value + 1)}>
            <RefreshCw size={16} aria-hidden="true" /> Atualizar
          </button>
          <button type="button" onClick={() => setExporting(true)}>
            <Download size={16} aria-hidden="true" /> Exportar
          </button>
        </div>
      </div>} />
    {result.status === 'loading' && <p className={styles.state} role="status">Carregando o resumo…</p>}
    {result.status === 'error' && <p className={styles.state} role="alert">Não foi possível carregar o resumo. Use Atualizar para tentar novamente.</p>}
    {result.status === 'ready' && <OverviewSummary data={result.data} onFilter={filterFromSummary} />}
    <div className={result.status === 'ready' ? styles.workspace : undefined}>
      <FamilyExplorer eventId={eventId} filters={filters} refresh={refresh}
        familiesWithPendingOrder={result.status === 'ready' ? result.data.contributions.familiesWithPendingOrder : 0}
        onFilter={(next) => setFilters((current) => ({ ...current, page: 0, ...next }))}
        onFamily={openFamily} onAccessDenied={onAccessDenied} />
      {result.status === 'ready' && <OverviewOperations data={result.data} onFamily={openFamily} onNavigate={onNavigate} />}
    </div>
    {family && <FamilyOverviewDialog eventId={eventId} family={family} onAccessDenied={onAccessDenied}
      onClose={() => setFamily(null)} />}
    {exporting && <OverviewExportDialog eventId={eventId} filters={filters} onAccessDenied={onAccessDenied}
      onClose={() => setExporting(false)} />}
  </div>;
}
