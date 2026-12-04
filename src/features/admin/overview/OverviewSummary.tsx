import type { MouseEvent } from 'react';
import { ArrowDownRight, CircleAlert, Gift, Package, Users } from 'lucide-react';
import { formatBRL } from '../../../lib/formatBRL';
import type { FamilyFilters, OverviewData } from './adminOverview.types';
import styles from './AdminOverview.module.css';

const formatCount = new Intl.NumberFormat('pt-BR');

interface OverviewSummaryProps {
  data: OverviewData;
  onFilter: (filters: Partial<FamilyFilters>) => void;
  onFamily: (id: string, name: string) => void;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export function OverviewSummary({ data, onFilter, onFamily, onNavigate }: OverviewSummaryProps) {
  const { attendance, contributions, inventory } = data;
  const withoutGift = attendance.families - contributions.familiesWithGift;
  const rsvp = [
    { label: 'Confirmados', count: attendance.confirmed, className: styles.confirmed },
    { label: 'Pendentes', count: attendance.pending, className: styles.pending },
    { label: 'Recusados', count: attendance.declined, className: styles.declined },
    { label: 'Expirados', count: attendance.expired, className: styles.expired },
  ];

  return <>
    <div className={styles.summaryGrid}>
      <section className={styles.attendance} aria-labelledby="overview-attendance">
        <h2 id="overview-attendance"><Users size={17} aria-hidden="true" /> Presença</h2>
        <p className={styles.attendanceTotal}>
          <strong>{formatCount.format(attendance.confirmed)}</strong>
          <span>de {formatCount.format(attendance.invited)} convidados confirmados</span>
        </p>
        <div className={styles.rsvpBar} aria-hidden="true">
          {rsvp.filter(({ count }) => count > 0).map(({ label, count, className }) =>
            <span key={label} className={className} style={{ flexGrow: count }} />)}
        </div>
        <dl className={styles.rsvpLegend}>
          {rsvp.map(({ label, count, className }) => (
            <div key={label}><dt><span className={className} />{label}</dt><dd>{formatCount.format(count)}</dd></div>
          ))}
        </dl>
        <div className={styles.attendanceFoot}>
          <span>{attendance.confirmedAdults} adultos · {attendance.confirmedChildren} crianças</span>
          <button type="button" onClick={() => onFilter({ rsvp: 'PENDING' })}>
            {attendance.familiesAwaitingReply} famílias com resposta pendente
            <ArrowDownRight size={15} aria-hidden="true" />
          </button>
          {attendance.partialReplies > 0 && <span>{attendance.partialReplies} com resposta parcial</span>}
        </div>
      </section>

      <section className={styles.giving} aria-labelledby="overview-gifts">
        <h2 id="overview-gifts"><Gift size={17} aria-hidden="true" /> Presentes pelo site</h2>
        <p className={styles.subtle}>{formatCount.format(attendance.families)} famílias convidadas</p>
        <div className={styles.givingRows}>
          <button type="button" onClick={() => onFilter({ gift: 'RECEIVED' })}>
            <span>Famílias que presentearam</span><strong>{formatCount.format(contributions.familiesWithGift)}</strong>
            <ArrowDownRight size={16} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onFilter({ gift: 'WITHOUT_CONFIRMED' })}>
            <span>Sem presente confirmado</span><strong>{formatCount.format(withoutGift)}</strong>
            <ArrowDownRight size={16} aria-hidden="true" />
          </button>
        </div>
        {contributions.familiesWithPendingOrder > 0 && <button type="button" className={styles.pendingLink}
          onClick={() => onFilter({ gift: 'PENDING' })}>
          {formatCount.format(contributions.familiesWithPendingOrder)} aguardando o primeiro pagamento
          <ArrowDownRight size={15} aria-hidden="true" />
        </button>}
        <dl className={styles.donorStats}>
          <div><dt>Convidados que presentearam</dt><dd>{formatCount.format(contributions.identifiedDonors)}</dd></div>
          <div><dt>Sem presente atribuído ao nome</dt><dd>{formatCount.format(attendance.invited - contributions.identifiedDonors)}</dd></div>
        </dl>
        {contributions.paidOrdersWithoutDonor > 0 && <p className={styles.subtle}>
          {formatCount.format(contributions.paidOrdersWithoutDonor)} pedidos confirmados em nome da família.
        </p>}
        <div className={styles.givingFoot}>
          <strong>{formatBRL(contributions.paidOrderAmount)}</strong><span>Valor das ordens confirmadas</span>
        </div>
      </section>
    </div>

    <div className={styles.operations}>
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
                : order.status === 'REFUNDED' ? 'Estorno registrado' : 'Aguardando confirmação'}</small></span>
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
    </div>
  </>;
}
