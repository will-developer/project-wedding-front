import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { navigateGuestLink } from '../../../app/guestNavigation';
import { updateGuestRsvp } from '../invitation.api';
import type { GuestInvitationResponse, GuestResponse } from '../invitation.types';
import { GuestRsvpRow } from './GuestRsvpRow';
import { RsvpAnswerList } from './RsvpAnswerList';
import type { RsvpAnswer } from './RsvpAnswerList';
import { RsvpReviewDialog } from './RsvpReviewDialog';
import { persistRsvpDraft, readRsvpDraft, rsvpDraftKey } from './rsvpDraft';
import { hasCompletedRsvp } from './rsvpStatus';
import styles from './GuestRsvpPage.module.css';

interface GuestRsvpFormProps {
  invitation: GuestInvitationResponse;
  onGuestSaved: (guest: GuestResponse) => void;
  onSessionExpired: () => void;
}

function savedAnswer(guest: GuestResponse) {
  return guest.rsvpStatus === 'confirmed' ? true : guest.rsvpStatus === 'declined' ? false : undefined;
}

export function GuestRsvpForm({ invitation, onGuestSaved, onSessionExpired }: GuestRsvpFormProps) {
  const storageKey = rsvpDraftKey(invitation);
  const [draft, setDraft] = useState(() => readRsvpDraft(storageKey, invitation.guests.map((guest) => guest.id)));
  const [phase, setPhase] = useState<'editing' | 'review' | 'saving' | 'complete'>(() =>
    hasCompletedRsvp(invitation.guests) && Object.keys(draft).length === 0 ? 'complete' : 'editing');
  const [showMissing, setShowMissing] = useState(false);
  const [error, setError] = useState('');
  const [deadlineRejected, setDeadlineRejected] = useState(false);
  const saving = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const result = useRef<HTMLElement>(null);
  const justSaved = useRef(false);
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  const closed = deadlineRejected || today > invitation.event.rsvpDeadline || invitation.guests.some((guest) => guest.rsvpStatus === 'expired');
  const answers: RsvpAnswer[] = invitation.guests.flatMap((guest) => typeof draft[guest.id] === 'boolean' ? [{ guest, attending: draft[guest.id] as boolean }] : []);
  const confirmedAnswers: RsvpAnswer[] = invitation.guests.flatMap((guest) => guest.rsvpStatus === 'confirmed' || guest.rsvpStatus === 'declined' ? [{ guest, attending: guest.rsvpStatus === 'confirmed' }] : []);
  const attendingCount = confirmedAnswers.filter((answer) => answer.attending).length;

  useEffect(() => {
    persistRsvpDraft(storageKey, closed || phase === 'complete' ? null : draft);
  }, [storageKey, draft, closed, phase]);

  useLayoutEffect(() => {
    const panel = result.current;
    if (phase !== 'complete' || !panel) return;
    resultTitle.current?.focus({ preventScroll: true });
    const seal = panel.querySelector(`.${styles.resultMark}`);
    const receipt = panel.querySelector(`.${styles.answerList}`);
    if (justSaved.current && seal) {
      justSaved.current = false;
      const bounds = seal.getBoundingClientRect();
      if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
        seal.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    }
    if (!seal || !receipt || !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const reveal = (target: Element) => {
      if (target === seal) panel.dataset.sealVisible = '';
      else panel.dataset.receiptVisible = '';
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveal(entry.target);
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '16px' });
    for (const target of [seal, receipt]) {
      const bounds = target.getBoundingClientRect();
      if (bounds.top < window.innerHeight && bounds.bottom > 0) reveal(target);
      else observer.observe(target);
    }
    return () => observer.disconnect();
  }, [phase]);

  function editAnswers() {
    setDraft(Object.fromEntries(confirmedAnswers.map(({ guest, attending }) => [guest.id, attending])));
    setShowMissing(false);
    setError('');
    setPhase('editing');
  }

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (closed || !invitation.guests.length) return;
    if (answers.length !== invitation.guests.length) {
      setShowMissing(true);
      const missing = invitation.guests.find((guest) => draft[guest.id] === undefined);
      const target = Array.from(form.current?.querySelectorAll<HTMLInputElement>('input') ?? []).find((input) => input.name === `guest-${missing?.id}`);
      target?.focus();
      return;
    }
    setError('');
    setPhase('review');
  }

  async function save() {
    if (saving.current || closed) return;
    saving.current = true;
    setError('');
    setPhase('saving');
    let saved = 0;
    try {
      for (const { guest, attending } of answers) {
        const response = await updateGuestRsvp(guest.id, attending);
        onGuestSaved(response);
        saved += 1;
      }
      justSaved.current = true;
      setPhase('complete');
    } catch (cause: unknown) {
      const status = isAxiosError(cause) ? cause.response?.status : undefined;
      if (status === 401) { onSessionExpired(); return; }
      if (status === 409) {
        setDeadlineRejected(true);
        setPhase('editing');
        setError('O prazo para responder ao convite terminou. As respostas já salvas foram mantidas.');
      } else {
        setPhase('review');
        const detail = status === 403 ? 'Não foi possível autorizar o envio. Tente novamente.' : status === 404 ? 'Uma pessoa deste convite não está mais disponível. Recarregue a página para atualizar a lista.' : 'Não foi possível salvar todas as respostas. Confira sua conexão e tente novamente.';
        setError(`${saved ? `${saved === 1 ? 'Uma resposta foi salva' : `${saved} respostas foram salvas`}. ` : ''}${detail} Você pode repetir o envio sem duplicar as confirmações.`);
      }
    } finally {
      saving.current = false;
    }
  }

  return <section className={styles.invitation} id="respostas" aria-labelledby="group-title">
    <div className={styles.invitationHeading}>
      <p>Este convite é para</p><h2 id="group-title">{invitation.groupName}</h2>
      <p>{invitation.guests.length} {invitation.guests.length === 1 ? 'pessoa' : 'pessoas'}</p>
    </div>
    {phase === 'complete' ? <section ref={result} className={styles.result} aria-labelledby="result-title">
      <span className={styles.resultMark} aria-hidden="true">
        <svg width="25" height="25" viewBox="0 0 24 24" fill="none">
          <path d="m4 12 5 5L20 6" pathLength="1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <h2 ref={resultTitle} id="result-title" tabIndex={-1}>Tudo conferido.</h2>
      <p>{attendingCount === 0 ? 'Recebemos suas respostas. Obrigado por nos avisar.' : `${attendingCount} ${attendingCount === 1 ? 'pessoa vai' : 'pessoas vão'} celebrar com a gente.`}</p>
      <RsvpAnswerList answers={confirmedAnswers} />
      {!closed && <button type="button" className={styles.primary} onClick={editAnswers}>Alterar respostas</button>}
      <a href="/" onClick={navigateGuestLink} className={styles.textLink}>Voltar ao site do casamento</a>
    </section> : <form ref={form} noValidate onSubmit={review}>
      {closed && <p className={styles.notice} role="status">O prazo para responder a este convite terminou. As respostas salvas continuam abaixo.</p>}
      {!invitation.guests.length && <p className={styles.notice}>Não há pessoas cadastradas neste convite. Fale com os noivos para conferir.</p>}
      <div className={styles.people}>
        {invitation.guests.map((guest) => <GuestRsvpRow key={guest.id} guest={guest} attending={closed ? savedAnswer(guest) : draft[guest.id]} invalid={!closed && showMissing && draft[guest.id] === undefined} disabled={closed || phase === 'saving'} onChange={(attending) => setDraft((current) => ({ ...current, [guest.id]: attending }))} />)}
      </div>
      <div className={styles.formEnd}>
        {error && phase === 'editing' && <p role="alert" className={styles.error}>{error}</p>}
        {!closed && invitation.guests.length > 0 && <>
          <p role="status" className={styles.progress}>{answers.length} de {invitation.guests.length} pessoas com resposta escolhida.
            <span aria-hidden="true" className={styles.progressTrack}>
              <span style={{ transform: `scaleX(${answers.length / invitation.guests.length})` }} />
            </span>
          </p>
          {showMissing && answers.length !== invitation.guests.length && <p role="alert" className={styles.error}>Falta responder por algumas pessoas. Veja os nomes acima.</p>}
          <button type="submit" className={styles.primary}>Revisar respostas</button>
          <p className={styles.fine}>Você poderá conferir tudo antes de concluir.</p>
        </>}
      </div>
    </form>}
    {(phase === 'review' || phase === 'saving') && <RsvpReviewDialog answers={answers} pending={phase === 'saving'} error={error} onConfirm={() => { void save(); }} onClose={() => { if (!saving.current) setPhase('editing'); }} />}
  </section>;
}
