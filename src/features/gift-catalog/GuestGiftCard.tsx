import { useState } from 'react';
import { ArrowUpRight, CircleCheck, Gift } from 'lucide-react';
import type { GuestGiftResponse } from './guestGifts.types';
import { formatBRL } from '../../lib/formatBRL';
import styles from './GuestGiftCatalog.module.css';

export function GiftPhoto({ gift, className = '' }: { gift: GuestGiftResponse; className?: string }) {
  const [failed, setFailed] = useState(false);
  return <span className={`${styles.photo} ${className}`.trim()}>
    {gift.imageUrl?.startsWith('https://') && !failed
      ? <img src={gift.imageUrl} alt="" width="400" height="400" loading="lazy" decoding="async" referrerPolicy="no-referrer" draggable={false} onError={() => setFailed(true)} />
      : <span className={styles.photoFallback}><Gift size={30} strokeWidth={1} aria-hidden="true" /><span>Imagem em breve</span></span>}
  </span>;
}

export function ReceivedGiftCard({ gift }: { gift: GuestGiftResponse }) {
  return <li className={styles.card}>
    <GiftPhoto gift={gift} />
    <h3 className={styles.productName}>{gift.name}</h3>
    <span className={styles.receivedStatus}><CircleCheck size={16} aria-hidden="true" />Já presenteado</span>
  </li>;
}

export function GuestGiftCard({ gift, onDetails }: { gift: GuestGiftResponse; onDetails: (gift: GuestGiftResponse) => void }) {
  const available = gift.availableQuantity > 0;
  const pix = gift.checkoutOptions?.find((option) => option.method === 'PIX');
  const card = gift.checkoutOptions?.find((option) => option.method === 'CREDIT_CARD');
  const interestFreeInstallments = card?.interestFreeInstallments ?? 0;
  return <li className={styles.card}>
    <button type="button" className={styles.photoButton} aria-label={`Ver detalhes: ${gift.name}`} onClick={() => onDetails(gift)}>
      <GiftPhoto key={gift.imageUrl} gift={gift} />
      <span className={styles.inspect} aria-hidden="true"><ArrowUpRight size={17} /></span>
    </button>
    <h3 className={styles.productName}><button type="button" onClick={() => onDetails(gift)}>{gift.name}</button></h3>
    <div className={styles.pricing}>
      {available && pix && <p className={styles.giftPrice}>{formatBRL(pix.totalAmount)} <small>no Pix</small></p>}
      {available && card && <span>
        {formatBRL(card.totalAmount)} no cartão
        {interestFreeInstallments > 1 && ` · até ${interestFreeInstallments}x sem juros`}
      </span>}
      {available && !pix && !card && <span>Consulte as opções de pagamento</span>}
      {!available && <span>Indisponível no momento</span>}
    </div>
    <button type="button" className={styles.action} onClick={() => onDetails(gift)} aria-label={`${available ? 'Presentear' : 'Ver detalhes'}: ${gift.name}`}>{available ? 'Quero presentear' : 'Ver presente'}</button>
  </li>;
}
