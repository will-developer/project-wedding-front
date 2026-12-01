import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { GiftPhoto } from './GuestGiftCard';
import { giftCurrency } from './catalogGroups';
import { getCardPaymentPreview } from './cardPaymentPreview';
import type { GuestGiftResponse } from './guestGifts.types';
import styles from './GuestGiftCatalog.module.css';

export function GiftDetailsDialog({ gift, onClose }: { gift: GuestGiftResponse; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const cardPreview = getCardPaymentPreview(gift.price);

  useEffect(() => {
    const node = dialog.current;
    const trigger = document.activeElement;
    if (!node) return;
    const overflow = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      node.close();
      document.body.style.overflow = overflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  return <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => {
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onClose();
  }}>
    <button type="button" className={styles.closeDialog} aria-label="Fechar detalhes do presente" onClick={onClose}><X size={22} aria-hidden="true" /></button>
    <div className={styles.detailLayout}>
      <GiftPhoto key={gift.imageUrl} gift={gift} />
      <div className={styles.detailContent}><p className={styles.detailCategory}>{gift.category.name}</p><h2 id={titleId}>{gift.name}</h2>
        {gift.description && <p className={styles.description}>{gift.description}</p>}
        <div className={styles.detailPrice}>
          <div><span>No Pix</span><strong>{giftCurrency.format(gift.price)}</strong><small>à vista</small></div>
          <div className={styles.detailCardPrice}><span>No cartão</span><strong>{cardPreview.installmentCount}x de {giftCurrency.format(cardPreview.installment)}</strong><small>Total {giftCurrency.format(cardPreview.total)}</small></div>
        </div>
        <p className={styles.detailNote}>{gift.availableQuantity === 0 ? 'Este presente está indisponível no momento. ' : ''}Parcelamento ilustrativo. O pagamento ainda não está disponível e nenhuma cobrança será realizada.</p>
        <button type="button" className={styles.action} onClick={onClose}>Voltar aos presentes</button>
      </div>
    </div>
  </dialog>;
}
