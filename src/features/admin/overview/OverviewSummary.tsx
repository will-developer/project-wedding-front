import type { MouseEvent } from 'react';
import { ArrowDownRight, CircleAlert, Gift, Package, Users, Wallet } from 'lucide-react';
import { formatBRL } from '../../../lib/formatBRL';
import type { FamilyFilters, OverviewData } from './adminOverview.types';
import styles from './AdminOverview.module.css';

const formatCount = new Intl.NumberFormat('pt-BR');
const paymentLabels = {
  AWAITING_PAYMENT: 'Aguardando confirmação',
  REFUNDED: 'Estorno registrado',
  LATE_PAYMENT: 'Pagamento após cancelamento · revisar estorno',
};

type ApplyFilter = (filters: Partial<FamilyFilters>) => void;

export function OverviewSummary({ data, onFilter }: { data: OverviewData; onFilter: ApplyFilter }) {
  const { attendance, contributions } = data;
  const withoutGift = attendance.families - contributions.familiesWithGift;
  const suppliers = attendance.suppliers ?? 0;
  const confirmedSuppliers = attendance.confirmedSuppliers ?? 0;
  return <div className={styles.summaryGrid}>
    <section className={`${styles.summaryTile} ${styles.giving}`} aria-labelledby="overview-gifts">
      <h2 id="overview-gifts"><Gift size={18} aria-hidden="true" /> Famílias e presentes</h2>
      <p className={styles.headline}>
        <strong>{formatCount.format(contributions.familiesWithGift)}</strong>
        <span>de {formatCount.format(attendance.families)} famílias presentearam</span>
      </p>
      <div className={styles.quickLinks}>
        <button type="button" onClick={() => onFilter({ gift: 'RECEIVED' })}>
          Ver confirmados <ArrowDownRight size={15} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => onFilter({ gift: 'WITHOUT_CONFIRMED' })}>
          {formatCount.format(withoutGift)} sem presente confirmado <ArrowDownRight size={15} aria-hidden="true" />
        </button>
      </div>
    </section>
    <section className={`${styles.summaryTile} ${styles.metricTile}`} aria-labelledby="overview-attendance">
      <h2 id="overview-attendance"><Users size={18} aria-hidden="true" /> Presença</h2>
      <p className={styles.headline}>
        <strong>{formatCount.format(attendance.confirmed)} / {formatCount.format(attendance.invited)}</strong>
        <span>Convidados confirmados</span>
      </p>
      <div className={styles.quickLinks}>
        <button type="button" onClick={() => onFilter({ rsvp: 'PENDING' })}>
          {formatCount.format(attendance.familiesAwaitingReply)} {attendance.familiesAwaitingReply === 1 ? 'família com resposta pendente' : 'famílias com resposta pendente'}
          <ArrowDownRight size={15} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => onFilter({ supplierOnly: true })}>
          Fornecedores · {formatCount.format(confirmedSuppliers)} de {formatCount.format(suppliers)} confirmados
          <ArrowDownRight size={15} aria-hidden="true" />
        </button>
      </div>
    </section>
    <section className={`${styles.summaryTile} ${styles.metricTile}`} aria-labelledby="overview-amount">
      <h2 id="overview-amount"><Wallet size={18} aria-hidden="true" /> Valor dos pedidos</h2>
      <p className={styles.headline}><strong className={styles.moneyTotal}>{formatBRL(contributions.paidOrderAmount)}</strong></p>
      <p className={styles.subtle}>{formatCount.format(contributions.paidOrders)} {contributions.paidOrders === 1 ? 'pedido confirmado' : 'pedidos confirmados'}</p>
    </section>
  </div>;
}

export function OverviewOperations({ data, onFamily, onNavigate }: {
  data: OverviewData;
  onFamily: (id: string, name: string) => void;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const { attendance, contributions, inventory } = data;
  const rsvp = [
    { label: 'Confirmados', count: attendance.confirmed, className: styles.confirmed },
    { label: 'Pendentes', count: attendance.pending, className: styles.pending },
    { label: 'Recusados', count: attendance.declined, className: styles.declined },
    { label: 'Expirados', count: attendance.expired, className: styles.expired },
  ];

  return <aside className={styles.operations} aria-label="Acompanhamento">
      <section className={styles.panel} aria-labelledby="overview-rsvp">
        <h2 id="overview-rsvp"><Users size={17} aria-hidden="true" /> Respostas dos convidados</h2>
        <div className={styles.rsvpBar} aria-hidden="true">
          {rsvp.filter(({ count }) => count > 0).map(({ label, count, className }) =>
            <span key={label} className={className} style={{ flexGrow: count }} />)}
        </div>
        <dl className={styles.rsvpLegend}>
          {rsvp.map(({ label, count, className }) => (
            <div key={label}><dt><span className={className} />{label}</dt><dd>{formatCount.format(count)}</dd></div>
          ))}
        </dl>
        <p className={styles.subtle}>{attendance.confirmedAdults} {attendance.confirmedAdults === 1 ? 'adulto' : 'adultos'} · {attendance.confirmedChildren} {attendance.confirmedChildren === 1 ? 'criança' : 'crianças'}</p>
        {attendance.partialReplies > 0 && <p className={styles.subtle}>{attendance.partialReplies} famílias com resposta parcial</p>}
      </section>
      <section className={styles.panel} aria-labelledby="overview-attention">
        <header><h2 id="overview-attention"><CircleAlert size={17} aria-hidden="true" /> Pagamentos</h2></header>
        <dl className={styles.stats}>
          <div><dt>Confirmados</dt><dd>{contributions.paidOrders}</dd></div>
          <div><dt>Pendentes</dt><dd>{contributions.pendingOrders}</dd></div>
          <div><dt>Cancelados</dt><dd>{contributions.canceledOrders}</dd></div>
          <div><dt>Estornados</dt><dd>{contributions.refundedOrders}</dd></div>
        </dl>
        <p className={styles.subtle}>
          {contributions.pixOrders} via Pix · {contributions.cardOrders} no cartão
          {contributions.expiredReservations > 0 && ` · ${contributions.expiredReservations} reservas vencidas em conciliação`}
        </p>
        {data.attention.length > 0 && <ul className={styles.operationList}>
          {data.attention.map((order) => <li key={order.id}>
            <button type="button" onClick={() => onFamily(order.familyId, order.familyName)}>
              <span><strong>{order.familyName}</strong><small>{order.reservationExpired ? 'Reserva vencida'
                : paymentLabels[order.status]}</small></span>
              <span className={styles.amount}>{formatBRL(order.amount)}</span>
            </button>
          </li>)}
        </ul>}
        {data.attention.length === 0 && <p className={styles.subtle}>Nenhum pagamento pendente ou estornado.</p>}
      </section>
      <section className={styles.panel} aria-labelledby="overview-stock">
        <header>
          <h2 id="overview-stock"><Package size={17} aria-hidden="true" /> Estoque</h2>
          <a href="/admin/presentes" onClick={onNavigate}>Abrir catálogo</a>
        </header>
        <dl className={styles.stats}>
          <div><dt>Presentes ativos</dt><dd>{inventory.activeGifts}</dd></div>
          <div><dt>Unidades disponíveis</dt><dd>{inventory.availableUnits}</dd></div>
          <div><dt>Unidades reservadas</dt><dd>{inventory.reservedUnits}</dd></div>
          <div><dt>Itens sem estoque</dt><dd>{inventory.soldOutGifts}</dd></div>
        </dl>
        {data.lowStock.length > 0 && <ul className={styles.operationList}>
          {data.lowStock.map((gift) => <li className={styles.stockItem} key={gift.id}>
            <span><strong>{gift.name}</strong>{gift.reserved > 0 && <small>{gift.reserved} em reserva</small>}</span>
            <span>{gift.available === 0 ? 'Sem estoque' : '1 disponível'}</span>
          </li>)}
        </ul>}
        {data.lowStock.length === 0 && <p className={styles.subtle}>
          {inventory.activeGifts ? 'Os presentes ativos têm mais de uma unidade disponível.' : 'Nenhum presente ativo no catálogo.'}
        </p>}
      </section>
  </aside>;
}
