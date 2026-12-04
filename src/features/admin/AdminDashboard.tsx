import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent, MouseEvent } from 'react';
import { isAxiosError } from 'axios';
import { navigateInternalLink } from '../../app/browserNavigation';
import { AdminSectionHeader } from '../../components/ui/AdminSectionHeader';
import { Toast } from '../../components/ui/Toast';
import { getAdminEvents } from '../event/event.api';
import type { EventResponse } from '../event/event.types';
import { GiftCategories } from '../gift-categories/GiftCategories';
import { Gifts } from '../gifts/Gifts';
import { InviteGroups } from '../invite-groups/InviteGroups';
import { AdminEventSection } from './AdminEventSection';
import { AdminSidebar } from './AdminSidebar';
import { AdminOverview } from './overview/AdminOverview';
import { adminSections, useAdminSection } from './adminNavigation';
import type { AdminSection } from './adminNavigation';
import styles from './AdminDashboard.module.css';

interface AdminDashboardProps {
  login: string;
  signingOut: boolean;
  onLogout: () => void;
  onAccessDenied: (status: 401 | 403) => void;
}

type EventState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; event: EventResponse | null };

export function AdminDashboard({ login, signingOut, onLogout, onAccessDenied }: AdminDashboardProps) {
  const requestedSection = useAdminSection();
  const [eventState, setEventState] = useState<EventState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ section: AdminSection; message: string } | null>(null);
  const main = useRef<HTMLElement>(null);
  const dirtyForms = useRef(new Set<HTMLFormElement>());
  const event = eventState.status === 'loaded' ? eventState.event : null;
  const section = eventState.status === 'loaded' && !event ? adminSections[0] : requestedSection;

  const showNotice = useCallback((message: string) => {
    setNotice(message ? { section: section.id, message } : null);
  }, [section.id]);

  useEffect(() => {
    const controller = new AbortController();
    void getAdminEvents(controller.signal).then(
      (events) => {
        if (!controller.signal.aborted) setEventState({ status: 'loaded', event: events[0] ?? null });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        if (isAxiosError(error) && error.response?.status === 401) onAccessDenied(401);
        else setEventState({ status: 'error' });
      },
    );
    return () => controller.abort();
  }, [attempt, onAccessDenied]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${section.label} | Wedding System`;
    return () => { document.title = previousTitle; };
  }, [section.label]);

  useEffect(() => {
    if (eventState.status === 'loaded') main.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [section.id, eventState.status]);

  useEffect(() => {
    function warnBeforeUnload(event: BeforeUnloadEvent) {
      if (!Array.from(dirtyForms.current).some((form) => form.isConnected)) return;
      event.preventDefault();
      event.returnValue = true;
    }

    window.addEventListener('beforeunload', warnBeforeUnload);
    return () => window.removeEventListener('beforeunload', warnBeforeUnload);
  }, []);

  function markDraft(event: FormEvent<HTMLElement>) {
    if (!(event.target instanceof HTMLElement)) return;
    const form = event.target.closest('form');
    if (form) {
      for (const savedForm of dirtyForms.current) {
        if (!savedForm.isConnected) dirtyForms.current.delete(savedForm);
      }
      dirtyForms.current.add(form);
    }
  }

  function canLeaveSection() {
    if (saving || signingOut) return false;
    return !Array.from(dirtyForms.current).some((form) => form.isConnected)
      || window.confirm('Há alterações ainda não salvas. Sair desta seção?');
  }

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    navigateInternalLink(event, () => {
      if (event.currentTarget.getAttribute('aria-current') === 'page') return false;
      if (!canLeaveSection()) return false;
      setNotice(null);
      return true;
    });
  }

  function retry() {
    setEventState({ status: 'loading' });
    setAttempt((value) => value + 1);
  }

  function renderSection() {
    if (eventState.status !== 'loaded') {
      return <>
        <AdminSectionHeader id="admin-section-title" title={section.label} />
        {eventState.status === 'loading'
          ? <p className={styles.state} role="status">Carregando seu evento…</p>
          : <div className={styles.state}>
            <p>Os dados do evento não estão disponíveis agora.</p>
            <button className={styles.retry} onClick={retry} type="button">Tentar novamente</button>
          </div>}
      </>;
    }

    if (!event || section.id === 'event') {
      return <AdminEventSection event={event} onEventSaved={(savedEvent) => setEventState({ status: 'loaded', event: savedEvent })}
        onError={showNotice} onAccessDenied={onAccessDenied} onSavingChange={setSaving} onNavigate={navigate} />;
    }

    const sectionProps = { eventId: event.id, onError: showNotice, onAccessDenied, onSavingChange: setSaving };
    switch (section.id) {
      case 'overview': return <AdminOverview eventId={event.id} onAccessDenied={onAccessDenied} onNavigate={navigate} />;
      case 'guests': return <InviteGroups {...sectionProps} />;
      case 'categories': return <GiftCategories {...sectionProps} />;
      case 'gifts': return <Gifts {...sectionProps}
        categoriesLink={<a href="/admin/categorias" onClick={navigate}>Categorias de presentes</a>} />;
    }
  }

  return (
    <div className={styles.dashboard}>
      <a className={styles.skipLink} href="#admin-main" onClick={(event) => {
        event.preventDefault();
        main.current?.focus();
      }}>Ir para o conteúdo</a>
      <AdminSidebar login={login} section={section.id} hasEvent={event !== null} pending={saving}
        signingOut={signingOut} onNavigate={navigate} onLogout={() => { if (canLeaveSection()) onLogout(); }} />
      <main ref={main} id="admin-main" tabIndex={-1}
        className={section.id === 'overview' ? `${styles.main} ${styles.wideMain}` : styles.main}
        onChangeCapture={markDraft}>
        <div key={section.id}>{renderSection()}</div>
      </main>
      {notice?.section === section.id && <Toast message={notice.message} onDismiss={() => setNotice(null)} />}
    </div>
  );
}
