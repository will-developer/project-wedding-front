import { useState } from 'react';
import { Gift } from 'lucide-react';
import type { GuestGiftResponse } from './guestGifts.types';
import { formatBRL } from '../../lib/formatBRL';
import { getCardPaymentPreview } from './cardPaymentPreview';
import styles from './GuestGiftCatalog.module.css';

export function GiftPhoto({ gift, className = '' }: { gift: GuestGiftResponse; className?: string }) {
  const [failed, setFailed] = useState(false);
  return <span className={`${styles.photo} ${className}`.trim()}>
    {gift.imageUrl?.startsWith('https://') && !failed
      ? <img src={gift.imageUrl} alt="" width="400" height="400" loading="lazy" decoding="async" referrerPolicy="no-referrer" draggable={false} onError={() => setFailed(true)} />
      : <span className={styles.photoFallback}><Gift size={30} strokeWidth={1} aria-hidden="true" /><span>Imagem em breve</span></span>}
  </span>;
}

export function GuestGiftCard({ gift, onDetails }: { gift: GuestGiftResponse; onDetails: (gift: GuestGiftResponse) => void }) {
  const cardPreview = getCardPaymentPreview(gift.price);
  return <li className={styles.card}>
    <button type="button" className={styles.photoButton} aria-label={`Ver detalhes: ${gift.name}`} onClick={() => onDetails(gift)}><GiftPhoto key={gift.imageUrl} gift={gift} /></button>
    <h3 className={styles.productName}><button type="button" onClick={() => onDetails(gift)}>{gift.name}</button></h3>
    <div className={styles.pricing}>
      <p className={styles.pixPrice}>{formatBRL(gift.price)} <span>no Pix</span></p>
      <p className={styles.installment}>ou <strong>{cardPreview.installmentCount}x de {formatBRL(cardPreview.installment)}</strong> no cartão</p>
      <p className={styles.cardTotal}>Total no cartão: {formatBRL(cardPreview.total)}</p>
      {gift.availableQuantity === 0 && <span>Indisponível no momento</span>}
    </div>
    <button type="button" className={styles.action} onClick={() => onDetails(gift)} aria-label={`Presentear: ${gift.name}`}>Quero presentear</button>
  </li>;
}
