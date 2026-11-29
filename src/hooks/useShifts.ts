import { useEffect, useState } from 'react';
import { listShifts } from '../api/scheduleApi';
import type { Shift, SiteId } from '../types/schedule';

interface UseShiftsResult {
  shifts: Shift[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useShifts(siteId: SiteId | 'all'): UseShiftsResult {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    listShifts({ siteId }, controller.signal)
      .then((result) => {
        setShifts(result);
        setLoading(false);
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;

        setError(
          requestError instanceof Error ? requestError.message : 'Could not load shifts',
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [siteId, reloadVersion]);

  return {
    shifts,
    loading,
    error,
    reload: () => setReloadVersion((value) => value + 1),
  };
}
