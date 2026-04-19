import { useEffect, useState } from 'react';

import { getDb } from '@/services/db';
import { seedIfEmpty } from '@/services/seed';

export function useDbBootstrap(): { ready: boolean; error: Error | null } {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await getDb();
        await seedIfEmpty();
        if (!cancelled) setReady(true);
      } catch (e) {
        if (!cancelled) setError(e as Error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { ready, error };
}
