import { useId } from 'react';
import { ModalDialog } from '../../../components/ui/ModalDialog';
import { RsvpAnswerList } from './RsvpAnswerList';
import type { RsvpAnswer } from './RsvpAnswerList';
import styles from './GuestRsvpPage.module.css';

interface RsvpReviewDialogProps {
  answers: RsvpAnswer[];
  pending: boolean;
  error: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function RsvpReviewDialog({ answers, pending, error, onConfirm, onClose }: RsvpReviewDialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  return <ModalDialog className={styles.dialog} aria-labelledby={titleId} aria-describedby={descriptionId} aria-busy={pending} onCancel={(event) => { event.preventDefault(); if (!pending) onClose(); }}>
    <button type="button" className={styles.close} aria-label="Fechar revisão" disabled={pending} onClick={onClose}>×</button>
    <div className={styles.reviewHeading}>
      <h2 id={titleId}>Está tudo certinho?</h2>
      <p className={styles.reviewCopy} id={descriptionId}>Confira a resposta de cada pessoa.</p>
    </div>
    <div className={styles.reviewBody}>
      <RsvpAnswerList answers={answers} />
      {error && <p className={styles.saveError} role="alert">{error}</p>}
    </div>
    <div className={styles.reviewActions}>
      <button type="button" className={styles.primary} disabled={pending} onClick={onConfirm}>
        {pending ? 'Salvando respostas…' : error ? 'Tentar salvar novamente' : 'Confirmar respostas'}
      </button>
      <button type="button" className={styles.textLink} disabled={pending} onClick={onClose}>Voltar e ajustar</button>
    </div>
  </ModalDialog>;
}
