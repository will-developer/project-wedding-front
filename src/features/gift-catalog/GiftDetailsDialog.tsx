import { useEffect, useId, useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import { X } from 'lucide-react';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { DropdownSelect } from '../../components/ui/DropdownSelect';
import { formatBRL } from '../../lib/formatBRL';
import { GiftPhoto } from './GuestGiftCard';
import { readCheckoutAttempt, writeCheckoutAttempt } from './giftCheckoutAttempt';
import type { GiftCheckoutAttempt } from './giftCheckoutAttempt';
import type { GuestResponse } from '../invitation/invitation.types';
import { getGiftCheckoutQuotes, startGiftCheckout } from './guestGifts.api';
import type { GiftCheckoutOption, GiftCheckoutQuotes, GiftPaymentMethod, GuestGiftResponse } from './guestGifts.types';
import styles from './GiftDetailsDialog.module.css';

type QuotesState = { status: 'loading' | 'error' } | { status: 'loaded'; data: GiftCheckoutQuotes };

const methodLabels: Record<GiftPaymentMethod, string> = { PIX: 'Pix', CREDIT_CARD: 'Cartão de crédito' };

interface GiftDetailsDialogProps {
  gift: GuestGiftResponse;
  guests: GuestResponse[];
  onClose: () => void;
  onAccessDenied: (status: 401 | 403) => void;
}

export function GiftDetailsDialog({ gift, guests, onClose, onAccessDenied }: GiftDetailsDialogProps) {
  const titleId = useId();
  const [quotes, setQuotes] = useState<QuotesState>({ status: 'loading' });
  const [quoteRequest, setQuoteRequest] = useState(0);
  const [method, setMethod] = useState<GiftPaymentMethod | null>(null);
  const [donorGuestId, setDonorGuestId] = useState('');
  const [isOpening, setIsOpening] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const inFlight = useRef(false);
  const [attempts, setAttempts] = useState<Partial<Record<GiftPaymentMethod, { total: number; attempt: GiftCheckoutAttempt }>>>({});

  useEffect(() => {
    const controller = new AbortController();
    void getGiftCheckoutQuotes(gift.id, controller.signal).then((data) => {
      if (!controller.signal.aborted) setQuotes({ status: 'loaded', data });
    }, (error: unknown) => {
      if (controller.signal.aborted) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401 || status === 403) { onAccessDenied(status); return; }
      setQuotes({ status: 'error' });
    });
    return () => controller.abort();
  }, [gift.id, onAccessDenied, quoteRequest]);

  const options = quotes.status === 'loaded' ? quotes.data.options.filter((option) =>
    quotes.data.available || readCheckoutAttempt(gift.id, option) !== null) : [];
  const selected = options.find((option) => option.method === method) ?? options[0];
  function savedAttempt(quote: GiftCheckoutOption) {
    const previous = attempts[quote.method];
    return previous?.total === quote.totalAmount ? previous.attempt : readCheckoutAttempt(gift.id, quote);
  }

  const storedAttempt = selected ? savedAttempt(selected) : null;
  const selectedDonor = storedAttempt ? storedAttempt.donorGuestId ?? '' : donorGuestId;
  const donorOptions: Array<readonly [string, string]> = [
    ['', 'Em nome da família'],
    ...guests.map((guest) => [guest.id, guest.name] as const),
  ];
  if (selectedDonor && !donorOptions.some(([id]) => id === selectedDonor)) {
    donorOptions.push([selectedDonor, 'Convidado selecionado']);
  }
  const interestFreeInstallments = selected?.interestFreeInstallments ?? 0;

  function reloadQuotes() {
    setQuotes({ status: 'loading' });
    setQuoteRequest((value) => value + 1);
  }

  async function openCheckout(quote: GiftCheckoutOption) {
    if (inFlight.current) return;
    inFlight.current = true;
    setIsOpening(true);
    setCheckoutError(null);
    try {
      const attempt = savedAttempt(quote)
        ?? { id: crypto.randomUUID(), donorGuestId: donorGuestId || null };
      setAttempts((current) => ({ ...current, [quote.method]: { total: quote.totalAmount, attempt } }));
      writeCheckoutAttempt(gift.id, quote, attempt);
      const url = await startGiftCheckout(gift.id, quote, attempt);
      window.location.assign(url);
    } catch (error: unknown) {
      const response = isAxiosError<{ code?: string }>(error) ? error.response : undefined;
      const status = response?.status;
      if (status === 401 || status === 403) { onAccessDenied(status); return; }
      const code = response?.data?.code;
      const rejected = status === 502 && code === 'checkout_rejected';
      if (rejected || status === 404 || status === 409) {
        setAttempts((current) => ({ ...current, [quote.method]: undefined }));
        writeCheckoutAttempt(gift.id, quote, null);
        if (rejected) setCheckoutError('O Mercado Pago recusou a abertura do checkout. Tente outra forma de pagamento ou volte mais tarde.');
        else if (code === 'gift_checkout_already_open') setCheckoutError('Seu grupo já tem um pagamento aberto para este presente. Retome com os mesmos dados ou aguarde a reserva expirar.');
        else if (code === 'gift_checkout_limit') setCheckoutError('Seu grupo atingiu o limite de reservas. Conclua um dos pagamentos ou aguarde uma reserva expirar.');
        else setCheckoutError('O valor ou a disponibilidade mudou. Confira os dados do presente.');
        reloadQuotes();
      } else {
        setCheckoutError('Não foi possível abrir o Mercado Pago. Tente novamente com a mesma opção.');
      }
    } finally {
      inFlight.current = false;
      setIsOpening(false);
    }
  }

  return (
    <ModalDialog className={styles.dialog} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); if (!isOpening) onClose(); }}
      onClick={(event) => {
        if (isOpening || event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onClose();
      }}>
      <button type="button" className={styles.closeDialog} aria-label="Fechar detalhes do presente" disabled={isOpening} onClick={onClose}>
        <X size={22} aria-hidden="true" />
      </button>
      <div className={styles.detailLayout}>
        <GiftPhoto key={gift.imageUrl} gift={gift} className={styles.detailPhoto} />
        <div className={styles.detailContent}>
          <p className={styles.detailCategory}>{gift.category.name}</p>
          <h2 id={titleId}>{gift.name}</h2>
          {gift.description && <p className={styles.description}>{gift.description}</p>}
          {quotes.status === 'loading' && <p className={styles.feedback} role="status">Consultando valores…</p>}
          {quotes.status === 'error' && <div className={styles.feedback}>
            <p role="alert">Não foi possível consultar o valor deste presente.</p>
            <button type="button" className={styles.action} onClick={reloadQuotes}>Tentar novamente</button>
          </div>}
          {quotes.status === 'loaded' && !selected && <p className={styles.feedback} role="status">
            {quotes.data.available ? 'O pagamento está indisponível no momento.' : 'Este presente está indisponível no momento.'}
          </p>}
          {selected && <>
            <fieldset className={styles.methods} disabled={isOpening}>
              <legend>Forma de pagamento</legend>
              <div className={styles.methodOptions}>
                {options.map((option) => <label key={option.method} className={styles.method}>
                  <input type="radio" name={`${titleId}-payment`} checked={selected.method === option.method}
                    onChange={() => { setMethod(option.method); setCheckoutError(null); }} />
                  <span>{methodLabels[option.method]}</span>
                </label>)}
              </div>
            </fieldset>
            <dl className={styles.detailPrice} aria-live="polite">
              <div className={styles.total}><dt>{selected.method === 'PIX' ? 'Total no Pix' : 'Total no cartão'}</dt><dd key={selected.method}>{formatBRL(selected.totalAmount)}</dd></div>
            </dl>
            {selected.method === 'CREDIT_CARD' && <p className={styles.detailNote}>
              {interestFreeInstallments > 1
                ? <>Até <span className={styles.interestFree}>{interestFreeInstallments}x sem juros</span></>
                : 'Até 12x no cartão'}
              {interestFreeInstallments > 1 && interestFreeInstallments < 12 && ' ou até 12x com juros'}.
            </p>}
            {guests.length > 0 && <DropdownSelect className={styles.donor} label="Quem envia o presente?"
              options={donorOptions} value={selectedDonor} disabled={isOpening || storedAttempt !== null}
              onChange={setDonorGuestId} />}
            <button type="button" className={styles.action} disabled={isOpening} aria-busy={isOpening}
              onClick={() => void openCheckout(selected)}>
              {isOpening ? 'Abrindo Mercado Pago…' : checkoutError ? 'Tentar novamente' : 'Pagar pelo Mercado Pago'}
            </button>
          </>}
          {checkoutError && <p className={styles.feedback} role="alert">{checkoutError}</p>}
        </div>
      </div>
    </ModalDialog>
  );
}
