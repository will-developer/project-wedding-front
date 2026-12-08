import { MapPin } from 'lucide-react';
import type { GuestEventResponse } from '../invitation/invitation.types';
import styles from './WeddingVenueSection.module.css';

function normalizeVenue(value: string) {
  return value.trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ');
}

function getMapsHref(value: string | null) {
  if (!value?.trim()) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function getEventDate(value: string) {
  const instant = new Date(value);
  if (!Number.isFinite(instant.getTime())) return null;
  const timeZone = 'America/Sao_Paulo';
  const calendar = new Intl.DateTimeFormat('pt-BR', {
    timeZone, day: 'numeric', month: 'long', year: 'numeric',
  }).formatToParts(instant);
  const weekday = new Intl.DateTimeFormat('pt-BR', { timeZone, weekday: 'long' }).format(instant);
  const time = new Intl.DateTimeFormat('pt-BR', {
    timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(instant).replace(':', 'h');
  return {
    day: calendar.find((part) => part.type === 'day')?.value,
    month: calendar.find((part) => part.type === 'month')?.value,
    year: calendar.find((part) => part.type === 'year')?.value,
    weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1),
    time,
  };
}

export function WeddingVenueSection({ event }: { event: GuestEventResponse }) {
  const date = getEventDate(event.eventDate);
  const receptionLocation = event.receptionLocation?.trim();
  const separateReception = Boolean(receptionLocation && normalizeVenue(receptionLocation) !== normalizeVenue(event.ceremonyLocation));
  const venues = [{
    label: separateReception ? 'Cerimônia' : 'Cerimônia & recepção',
    name: event.ceremonyLocation.trim() || 'Local da cerimônia em breve',
    mapsHref: getMapsHref(event.ceremonyMapsUrl) ?? (!separateReception ? getMapsHref(event.receptionMapsUrl) : undefined),
  }];
  if (separateReception && receptionLocation) {
    venues.push({ label: 'Recepção', name: receptionLocation, mapsHref: getMapsHref(event.receptionMapsUrl) });
  }

  return (
    <section className={styles.section} id="dia" aria-labelledby="venue-title">
      <div className={styles.content}>
        <header className={styles.date} data-arrival="" data-home-motion="observe">
          <p>Nosso encontro</p>
          <h2 id="venue-title">
            {date ? <time dateTime={event.eventDate}>
              {date.day} de {date.month}{' '}
              <span className={styles.year}>de {date.year}</span>
            </time> : 'Um lugar para celebrar.'}
          </h2>
          {date && <div className={styles.when}>
            <span>{date.weekday}</span><span aria-hidden="true">·</span>
            <time dateTime={event.eventDate} aria-label={`${date.time}, horário de Brasília`}>{date.time}</time>
          </div>}
        </header>
        <div className={`${styles.venues} ${separateReception ? styles.separateVenues : ''}`}>
          {venues.map((venue) => (
            <article className={styles.venue} key={venue.label} aria-label={venue.label} data-arrival="" data-home-motion="observe">
              <div>
                <p className={styles.occasion}>{venue.label}</p>
                <h3>{venue.name}</h3>
              </div>
              {venue.mapsHref && <a href={venue.mapsHref} target="_blank" rel="noopener noreferrer">
                <MapPin size={18} strokeWidth={1.5} aria-hidden="true" />Como chegar
                <span className={styles.visuallyHidden}>: {venue.label} (abre em outra aba)</span>
              </a>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
