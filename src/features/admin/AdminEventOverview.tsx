import { useEffect, useState } from 'react';
import type { MouseEventHandler, ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, CalendarDays, Gift, MapPin, Users } from 'lucide-react';
import weddingPhoto from '../../assets/guest-landing/hero-beach.png';
import type { EventResponse } from '../event/event.types';
import { toEventDateTime } from '../event/eventDateTime';
import styles from './AdminEventOverview.module.css';

interface AdminEventOverviewProps {
  event: EventResponse;
  onNavigate: MouseEventHandler<HTMLAnchorElement>;
  editLocations: ReactNode;
}

const eventDate = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo',
});
const eventTime = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo',
});
const deadlineDate = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});
const daysFormat = new Intl.NumberFormat('pt-BR');
const millisecondsPerDay = 86_400_000;

function getWeddingDay(instant: string) {
  return toEventDateTime(instant).slice(0, 10);
}

function getToday() {
  return getWeddingDay(new Date().toISOString());
}

export function AdminEventOverview({ event, onNavigate, editLocations }: AdminEventOverviewProps) {
  const [today, setToday] = useState(getToday);
  const ceremony = new Date(event.eventDate);
  const ceremonyDay = getWeddingDay(event.eventDate);
  const days = (Date.parse(ceremonyDay) - Date.parse(today)) / millisecondsPerDay;
  const deadlineStatus = event.rsvpDeadline < today ? 'Prazo encerrado' : event.rsvpDeadline === today ? 'Último dia para responder' : 'Confirmações abertas';
  const sharedLocation = event.receptionLocation === null && event.receptionMapsUrl === null;
  const locations = [
    { name: 'Cerimônia', address: event.ceremonyLocation, map: event.ceremonyMapsUrl },
    { name: 'Recepção', address: sharedLocation ? 'No mesmo local da cerimônia' : event.receptionLocation, map: event.receptionMapsUrl },
  ];

  useEffect(() => {
    const refreshDate = () => setToday(getToday());
    const timer = window.setInterval(refreshDate, 60_000);
    window.addEventListener('focus', refreshDate);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshDate);
    };
  }, []);

  return (
    <div className={styles.overview}>
      <section className={styles.hero} aria-labelledby="event-title">
        <div className={styles.heroCopy}>
          <div>
            <h2 id="event-title">{event.title}</h2>
            <p className={styles.date}>
              <CalendarDays size={19} strokeWidth={1.5} aria-hidden="true" />
              <time dateTime={event.eventDate}>{eventDate.format(ceremony)} às {eventTime.format(ceremony)}</time>
            </p>
            <p className={styles.timezone}>Horário de Brasília</p>
          </div>
          <p className={styles.countdown}>
            {days > 0 ? (
              <><strong>{daysFormat.format(days)}</strong><span>{days === 1 ? 'dia para o casamento' : 'dias para o casamento'}</span></>
            ) : <span>{days === 0 ? 'O casamento é hoje' : 'Casamento realizado'}</span>}
          </p>
        </div>
        <div className={styles.photo}>
          <img src={weddingPhoto} alt="" width={1920} height={1080} />
        </div>
      </section>

      <div className={styles.details}>
        <section id="locais" className={styles.locations} aria-labelledby="event-locations-title">
          <header className={styles.locationsHeader}>
            <h2 id="event-locations-title"><MapPin size={20} strokeWidth={1.5} aria-hidden="true" />Locais</h2>
            {editLocations}
          </header>
          <ul className={styles.locationList}>
            {locations.map(({ name, address, map }) => (
              <li key={name} className={styles.location}>
                <div>
                  <h3>{name}</h3>
                  <p>{address}</p>
                </div>
                {map?.startsWith('https://') && <a href={map} target="_blank" rel="noopener noreferrer"
                  aria-label={`Ver ${name.toLowerCase()} no mapa (abre em nova aba)`}>
                  Ver mapa<ArrowUpRight size={15} aria-hidden="true" />
                </a>}
              </li>
            ))}
          </ul>
        </section>
        <div className={styles.shortcuts}>
          <a className={styles.detail} href="/admin/convidados" onClick={onNavigate}>
            <Users className={styles.icon} size={21} strokeWidth={1.5} aria-hidden="true" />
            <div>
              <h2>Prazo de confirmação</h2>
              <p><time dateTime={event.rsvpDeadline}>{deadlineDate.format(new Date(event.rsvpDeadline))}</time></p>
              <small>{deadlineStatus}</small>
            </div>
            <ArrowRight className={styles.arrow} size={18} aria-hidden="true" />
          </a>
          <a className={styles.gifts} href="/admin/presentes" onClick={onNavigate}>
            <Gift size={19} strokeWidth={1.5} aria-hidden="true" />
            <span>Gerenciar lista de presentes</span>
            <ArrowRight className={styles.arrow} size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
