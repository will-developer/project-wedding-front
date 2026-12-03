import { useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import { ArrowUpRight, CalendarDays, Flower2, MapPin, Pencil } from 'lucide-react';
import { AdminSectionHeader } from '../../components/ui/AdminSectionHeader';
import { createEvent, updateEvent } from '../event/event.api';
import type { EventRequest, EventResponse } from '../event/event.types';
import { EventForm } from '../event/EventForm';
import styles from './AdminEventSection.module.css';

interface AdminEventSectionProps {
  section: 'event' | 'locations';
  event: EventResponse | null;
  onEventSaved: (event: EventResponse) => void;
  onError: (message: string) => void;
  onAccessDenied: (status: 401 | 403) => void;
  onSavingChange: (pending: boolean) => void;
}

const eventDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Sao_Paulo',
});
const deadlineFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' });

function EventOverview({ event }: { event: EventResponse }) {
  return (
    <section className={styles.event} aria-labelledby="event-title">
      <p className={styles.caption}>O grande dia</p>
      <h2 id="event-title">{event.title}</h2>
      <dl className={styles.dates}>
        <div><dt>Data e horário</dt><dd><time dateTime={event.eventDate}>{eventDateFormatter.format(new Date(event.eventDate))}</time><small>Horário de Brasília</small></dd></div>
        <div><dt>Prazo para confirmar presença</dt><dd><time dateTime={event.rsvpDeadline}>{deadlineFormatter.format(new Date(`${event.rsvpDeadline}T00:00:00Z`))}</time></dd></div>
      </dl>
    </section>
  );
}

function EventLocations({ event }: { event: EventResponse }) {
  const locations = [
    { name: 'Cerimônia', address: event.ceremonyLocation, map: event.ceremonyMapsUrl, icon: MapPin },
    { name: 'Recepção', address: event.receptionLocation ?? 'No mesmo local da cerimônia', map: event.receptionMapsUrl, icon: Flower2 },
  ];

  return (
    <ul className={styles.locations}>
      {locations.map(({ name, address, map, icon: Icon }) => (
        <li className={styles.location} key={name}>
          <Icon size={21} strokeWidth={1.5} aria-hidden="true" />
          <div><h2>{name}</h2><p>{address}</p></div>
          {map?.startsWith('https://') && <a href={map} target="_blank" rel="noopener noreferrer"
            aria-label={`Ver ${name.toLowerCase()} no mapa (abre em nova aba)`}>
            Ver mapa<ArrowUpRight size={16} aria-hidden="true" />
          </a>}
        </li>
      ))}
    </ul>
  );
}

export function AdminEventSection({ section, event, onEventSaved, onError, onAccessDenied, onSavingChange }: AdminEventSectionProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const savePending = useRef(false);
  const headerAction = useRef<HTMLButtonElement>(null);
  const isLocations = section === 'locations';

  function openForm() {
    setConfirmation('');
    onError('');
    setEditing(true);
  }

  function closeForm() {
    setEditing(false);
    onError('');
    requestAnimationFrame(() => headerAction.current?.focus());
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

  const editLabel = isLocations ? 'Editar locais' : 'Editar evento';
  const title = editing ? (event ? editLabel : 'Criar evento') : (isLocations ? 'Locais' : 'Seu evento');

  return (
    <>
      <AdminSectionHeader id="admin-event-heading" title={title}
        description={isLocations && !editing ? 'Consulte os locais da cerimônia e da recepção.' : undefined}
        action={event && !editing && <button ref={headerAction} className={styles.action} type="button" onClick={openForm}>
          <Pencil size={16} aria-hidden="true" />{editLabel}
        </button>} />
      {confirmation && <p role="status">{confirmation}</p>}
      {editing && <EventForm event={event ?? undefined} scope={event ? section : undefined} pending={saving}
        onSubmit={(request, sharedLocation) => void save(request, sharedLocation)} onCancel={closeForm} onError={onError} />}
      {!editing && event && (isLocations ? <EventLocations event={event} /> : <EventOverview event={event} />)}
      {!editing && !event && <section className={styles.empty} aria-labelledby="empty-event-heading">
        <CalendarDays size={32} strokeWidth={1.25} aria-hidden="true" />
        <h2 id="empty-event-heading">Nenhum evento cadastrado</h2>
        <p>Cadastre a data e os locais para começar a organizar seu evento.</p>
        <button ref={headerAction} type="button" className={styles.action} onClick={openForm}>Criar evento</button>
      </section>}
    </>
  );
}
