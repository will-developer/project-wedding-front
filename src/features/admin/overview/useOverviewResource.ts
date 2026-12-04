import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';

type Resource<T> = { status: 'loading' | 'error' } | { status: 'ready'; data: T };

export function useOverviewResource<T>(
  load: (signal: AbortSignal) => Promise<T>,
  onAccessDenied: (status: 401 | 403) => void,
  revision = 0,
): Resource<T> {
  const [result, setResult] = useState<{ load: typeof load; revision: number; resource: Resource<T> } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal).then((data) => {
      if (!controller.signal.aborted) setResult({ load, revision, resource: { status: 'ready', data } });
    }, (error: unknown) => {
      if (controller.signal.aborted) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401 || status === 403) onAccessDenied(status);
      else setResult({ load, revision, resource: { status: 'error' } });
    });
    return () => controller.abort();
  }, [load, onAccessDenied, revision]);

  return result?.load === load && result.revision === revision ? result.resource : { status: 'loading' };
}
