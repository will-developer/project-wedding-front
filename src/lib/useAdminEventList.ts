import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';

type ListState<T> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; items: T[] };

interface AdminEventListOptions<T> {
  eventId: string;
  load: (eventId: string, signal: AbortSignal) => Promise<T[]>;
  onAccessDenied: (status: 401) => void;
  onError: (message: string) => void;
  errorMessage: string;
  forbiddenMessage?: string;
  enabled?: boolean;
}

export function useAdminEventList<T>({
  eventId, load, onAccessDenied, onError, errorMessage, forbiddenMessage, enabled = true,
}: AdminEventListOptions<T>) {
  const [state, setState] = useState<ListState<T>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    const { signal } = controller;
    void load(eventId, signal).then((items) => {
      if (!signal.aborted) setState({ status: 'loaded', items });
    }, (error: unknown) => {
      if (signal.aborted) return;

      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) {
        onAccessDenied(401);
        return;
      }

      setState({ status: 'error' });
      onError(status === 403 && forbiddenMessage ? forbiddenMessage : errorMessage);
    });

    return () => controller.abort();
  }, [enabled, eventId, load, attempt, onAccessDenied, onError, errorMessage, forbiddenMessage]);

  function retry() {
    onError('');
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }

  function updateItems(update: (items: T[]) => T[]) {
    setState((current) => current.status === 'loaded'
      ? { status: 'loaded', items: update(current.items) }
      : current);
  }

  return { state, updateItems, retry };
}
