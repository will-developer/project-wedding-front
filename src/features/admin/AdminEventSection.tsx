import { useRef, useState } from 'react';
import type { MouseEventHandler } from 'react';
import { isAxiosError } from 'axios';
import { CalendarDays, Pencil } from 'lucide-react';
import { AdminSectionHeader } from '../../components/ui/AdminSectionHeader';
import { createEvent, updateEvent } from '../event/event.api';
import type { EventRequest, EventResponse } from '../event/event.types';
import { EventForm } from '../event/EventForm';
import { AdminEventOverview } from './AdminEventOverview';
import styles from './AdminEventSection.module.css';

interface AdminEventSectionProps {
  event: EventResponse | null;
  onEventSaved: (event: EventResponse) => void;
  onError: (message: string) => void;
  onAccessDenied: (status: 401 | 403) => void;
  onSavingChange: (pending: boolean) => void;
  onNavigate: MouseEventHandler<HTMLAnchorElement>;
}

type EditingScope = 'event' | 'locations';

export function AdminEventSection({ event, onEventSaved, onError, onAccessDenied, onSavingChange, onNavigate }: AdminEventSectionProps) {
  const [editing, setEditing] = useState<EditingScope | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const savePending = useRef(false);
  const headerAction = useRef<HTMLButtonElement>(null);
  const locationsAction = useRef<HTMLButtonElement>(null);

  function openForm(scope: EditingScope) {
    setConfirmation('');
    onError('');
    setEditing(scope);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function closeForm() {
    const trigger = editing === 'locations' ? locationsAction : headerAction;
    setEditing(null);
    onError('');
    requestAnimationFrame(() => trigger.current?.focus());
  }

  async function save(request: EventRequest, receptionAtCeremonyLocation: boolean) {
    if (savePending.current) return;
    savePending.current = true;
    setSaving(true);
    onSavingChange(true);
    onError('');
    try {
      const savedEvent = event
        ? await updateEvent(event.id, request, receptionAtCeremonyLocation)
        : await createEvent(request, receptionAtCeremonyLocation);
      onEventSaved(savedEvent);
      setConfirmation(event ? 'Alterações salvas.' : 'Evento criado.');
      closeForm();
    } catch (error: unknown) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) onAccessDenied(401);
      else if (status === 403) onError('Não foi possível validar o salvamento. Recarregue a página e tente novamente.');
      else if (status === 400) onError('Confira os campos do evento e os dados da recepção.');
      else if (status === 404) onError('O evento não foi encontrado. Recarregue a página para conferir os dados atuais.');
      else if (status === 409) onError('Já existe um evento cadastrado. Recarregue a página para conferir.');
      else onError('Não foi possível confirmar o salvamento. Recarregue a página para verificar os dados antes de tentar novamente.');
    } finally {
      savePending.current = false;
      setSaving(false);
      onSavingChange(false);
    }
  }

  const title = editing === 'locations' ? 'Editar locais' : editing ? (event ? 'Editar evento' : 'Criar evento') : 'Seu evento';

  return (
    <>
      <AdminSectionHeader id="admin-event-heading" title={title}
        action={event && !editing && <button ref={headerAction} className={styles.action} type="button" onClick={() => openForm('event')}>
          <Pencil size={16} aria-hidden="true" />Editar evento
        </button>} />
      {confirmation && <p role="status">{confirmation}</p>}
      {editing && <EventForm event={event ?? undefined} scope={event ? editing : undefined} pending={saving}
        onSubmit={(request, sharedLocation) => void save(request, sharedLocation)} onCancel={closeForm} onError={onError} />}
      {!editing && event && <AdminEventOverview event={event} onNavigate={onNavigate}
        editLocations={<button ref={locationsAction} className={styles.action} type="button" onClick={() => openForm('locations')}>
          <Pencil size={15} aria-hidden="true" />Editar locais
        </button>} />}
      {!editing && !event && <section className={styles.empty} aria-labelledby="empty-event-heading">
        <CalendarDays size={32} strokeWidth={1.25} aria-hidden="true" />
        <h2 id="empty-event-heading">Nenhum evento cadastrado</h2>
        <p>Cadastre a data e os locais para começar a organizar seu evento.</p>
        <button ref={headerAction} type="button" className={styles.action} onClick={() => openForm('event')}>Criar evento</button>
      </section>}
    </>
  );
}
