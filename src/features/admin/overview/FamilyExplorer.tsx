import { useCallback, useId, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react';
import { ModalDialog } from '../../../components/ui/ModalDialog';
import { formatBRL } from '../../../lib/formatBRL';
import { getOverviewFamilies, getOverviewFamily } from './adminOverview.api';
import type { FamilyFilters, OrderStatus, OverviewData, RsvpStatus } from './adminOverview.types';
import { useOverviewResource } from './useOverviewResource';
import styles from './AdminOverview.module.css';

type AccessDenied = (status: 401 | 403) => void;

export interface SelectedFamily {
  id: string;
  name: string;
}

interface FamilyExplorerProps {
  eventId: string;
  filters: FamilyFilters;
  refresh: number;
  overview?: OverviewData;
  onFilter: (filters: Partial<FamilyFilters>) => void;
  onFamily: (id: string, name: string) => void;
  onAccessDenied: AccessDenied;
}

const orderLabels: Record<OrderStatus, string> = {
  AWAITING_PAYMENT: 'Pagamento pendente', PAID: 'Confirmado', CANCELED: 'Cancelado', REFUNDED: 'Estornado',
};
const rsvpLabels: Record<RsvpStatus, string> = {
  pending: 'Pendente', confirmed: 'Confirmado', declined: 'Recusado', expired: 'Expirado',
};
const orderDate = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo',
});

export function FamilyExplorer({ eventId, filters, refresh, overview, onFilter, onFamily, onAccessDenied }: FamilyExplorerProps) {
  const [retry, setRetry] = useState(0);
  const load = useCallback((signal: AbortSignal) => getOverviewFamilies(eventId, filters, signal), [eventId, filters]);
  const result = useOverviewResource(load, onAccessDenied, refresh + retry);
  const data = result.status === 'ready' ? result.data : null;
  const pages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1;

  return <section className={styles.familySection} aria-labelledby="overview-families">
    <header className={styles.familyHeading}>
      <h2 id="overview-families" tabIndex={-1}>Presentes por família</h2>
      {data && <span>{data.total} {data.total === 1 ? 'família' : 'famílias'}</span>}
    </header>
    {overview && <div className={styles.donorSummary}>
      <dl className={styles.donorStats}>
        <div><dt>Convidados que presentearam</dt><dd>{overview.contributions.identifiedDonors}</dd></div>
        <div><dt>Sem presente atribuído ao nome</dt><dd>{overview.attendance.invited - overview.contributions.identifiedDonors}</dd></div>
      </dl>
      {overview.contributions.paidOrdersWithoutDonor > 0 && <p className={styles.subtle}>
        {overview.contributions.paidOrdersWithoutDonor} pedidos confirmados sem convidado identificado.
      </p>}
    </div>}
    <div className={styles.filters}>
      <label><span>Buscar família</span><span className={styles.search}>
        <Search size={16} aria-hidden="true" />
        <input type="search" value={filters.search} maxLength={160} placeholder="Nome da família"
          onChange={(event) => onFilter({ search: event.target.value })} />
      </span></label>
      <label><span>Presente</span>
        <select value={filters.gift} onChange={(event) => onFilter({ gift: event.target.value as FamilyFilters['gift'] })}>
          <option value="ALL">Todos os estados</option>
          <option value="RECEIVED">Confirmado</option>
          <option value="WITHOUT_CONFIRMED">Sem presente confirmado</option>
          <option value="PENDING">Pagamento pendente</option>
          <option value="NONE">Sem pedido confirmado ou pendente</option>
        </select>
      </label>
      <label><span>Presença de algum membro</span>
        <select value={filters.rsvp} onChange={(event) => onFilter({ rsvp: event.target.value as FamilyFilters['rsvp'] })}>
          <option value="ALL">Todos os estados</option>
          <option value="CONFIRMED">Confirmada</option>
          <option value="PENDING">Pendente</option>
          <option value="DECLINED">Recusada</option>
          <option value="EXPIRED">Expirada</option>
        </select>
      </label>
    </div>
    {overview && overview.contributions.familiesWithPendingOrder > 0 && <div className={styles.quickLinks}>
      <button type="button" onClick={() => onFilter({ gift: 'PENDING' })}>
        {overview.contributions.familiesWithPendingOrder} {overview.contributions.familiesWithPendingOrder === 1
          ? 'família aguarda o primeiro pagamento' : 'famílias aguardam o primeiro pagamento'}
        <ArrowRight size={15} aria-hidden="true" />
      </button>
    </div>}
    {result.status === 'loading' && <p className={styles.state} role="status">Carregando famílias…</p>}
    {result.status === 'error' && <div className={styles.state} role="alert">
      Não foi possível carregar as famílias. <button type="button" onClick={() => setRetry((value) => value + 1)}>Tentar novamente</button>
    </div>}
    {data && data.families.length === 0 && <p className={styles.state}>Nenhuma família para os filtros selecionados.</p>}
    {data && data.families.length > 0 && <ul className={styles.families}>
      {data.families.map((family) => <li key={family.id}>
        <button className={styles.familyRow} type="button" onClick={() => onFamily(family.id, family.name)}>
          <span className={styles.familyName}><strong>{family.name}</strong>
            <small>{family.confirmed} de {family.members} confirmados</small></span>
          <span className={family.paidOrders ? styles.receivedBadge : styles.statusBadge}>
            {family.paidOrders ? `${family.receivedUnits} ${family.receivedUnits === 1 ? 'presente' : 'presentes'}`
              : family.pendingOrders ? 'Pagamento pendente' : 'Sem presente confirmado'}
          </span>
          <span className={styles.familyAmount}>{family.paidOrders > 0 ? formatBRL(family.paidOrderAmount) : '—'}</span>
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </li>)}
    </ul>}
    {data && (pages > 1 || data.page > 0) && <nav className={styles.pagination} aria-label="Páginas de famílias">
      <button type="button" disabled={data.page === 0} onClick={() => onFilter({ page: Math.min(pages - 1, data.page - 1) })}>
        <ArrowLeft size={16} aria-hidden="true" /> Anterior
      </button>
      <span>Página {data.page + 1} de {Math.max(pages, data.page + 1)}</span>
      <button type="button" disabled={data.page + 1 >= pages} onClick={() => onFilter({ page: data.page + 1 })}>
        Próxima <ArrowRight size={16} aria-hidden="true" />
      </button>
    </nav>}
  </section>;
}

export function FamilyOverviewDialog({ eventId, family, onClose, onAccessDenied }: {
  eventId: string; family: SelectedFamily; onClose: () => void; onAccessDenied: AccessDenied;
}) {
  const id = useId();
  const [retry, setRetry] = useState(0);
  const load = useCallback((signal: AbortSignal) => getOverviewFamily(eventId, family.id, signal), [eventId, family.id]);
  const result = useOverviewResource(load, onAccessDenied, retry);

  return <ModalDialog className={styles.dialog} aria-labelledby={id}
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className={styles.dialogBody}>
      <header><h2 id={id}>{family.name}</h2>
        <button type="button" onClick={onClose} aria-label="Fechar detalhes"><X size={18} aria-hidden="true" /></button>
      </header>
      {result.status === 'loading' && <p role="status">Carregando detalhes…</p>}
      {result.status === 'error' && <p role="alert">
        Não foi possível carregar os detalhes. <button type="button" onClick={() => setRetry((value) => value + 1)}>Tentar novamente</button>
      </p>}
      {result.status === 'ready' && <>
        <h3>Convidados</h3>
        {result.data.members.length === 0 && <p>Nenhum membro neste convite.</p>}
        <ul className={styles.dialogList}>
          {result.data.members.map((member) => <li key={member.id}>
            <span>{member.name}{member.child && <small>Criança</small>}</span>
            <span>{rsvpLabels[member.rsvpStatus]}</span>
          </li>)}
        </ul>
        <h3>Pedidos de presente</h3>
        {result.data.orders.length === 0 && <p>Nenhum pedido registrado para esta família.</p>}
        <ul className={styles.dialogList}>
          {result.data.orders.map((order) => <li key={order.itemId}>
            <span><strong>{order.giftName}</strong>
              <small>{orderDate.format(new Date(order.createdAt))}{order.method && ` · ${order.method === 'PIX' ? 'Pix' : 'Cartão'}`}</small>
              <small>{order.donorName ?? 'Em nome da família'}</small>
              {order.gatewayOrderId && <small className={styles.reference}>{order.gatewayOrderId}</small>}
            </span>
            <span>{formatBRL(order.amount)}<small>{orderLabels[order.status]}</small></span>
          </li>)}
        </ul>
        {result.data.moreOrders && <p>Exibindo os 30 itens de pedido mais recentes.</p>}
      </>}
    </div>
  </ModalDialog>;
}
