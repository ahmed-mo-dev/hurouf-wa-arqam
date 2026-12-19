import { useCallback, useEffect, useRef, useState } from 'react';
import { listChildProgress, upsertProgress } from '@/lib/db';
import type { Progress } from '@/lib/types';

export function useProgress(childId: string) {
  const [progress, setProgress] = useState<Progress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Time on task is measured here rather than in each screen: the moment of the
  // last save for an item is the start of the next slice.
  const clock = useRef<{ openedAt: number; last: Record<string, number> }>({
    openedAt: Date.now(),
    last: {},
  });

  useEffect(() => {
    if (!childId) return;
    listChildProgress(childId)
      .then(setProgress)
      .catch(() => setError('genericError'))
      .finally(() => setLoading(false));
  }, [childId]);

  const saveAttempt = useCallback(
    async (params: {
      contentId: string;
      correct: boolean;
      stars: number;
      status: 'started' | 'done';
    }) => {
      const existing = progress.find((p) => p.content_id === params.contentId);
      const now = Date.now();
      const since = clock.current.last[params.contentId] ?? clock.current.openedAt;
      const slice = Math.max(0, Math.min(Math.round((now - since) / 1000), 900));
      clock.current.last[params.contentId] = now;
      const next = {
        child_id: childId,
        content_id: params.contentId,
        status: params.status,
        stars: Math.max(existing?.stars ?? 0, params.stars),
        attempts: (existing?.attempts ?? 0) + 1,
        correct: (existing?.correct ?? 0) + (params.correct ? 1 : 0),
        wrong: (existing?.wrong ?? 0) + (params.correct ? 0 : 1),
        seconds: (existing?.seconds ?? 0) + slice,
      };
      const saved = await upsertProgress(next);
      setProgress((prev) => [...prev.filter((p) => p.content_id !== params.contentId), saved]);
      return saved;
    },
    [childId, progress],
  );

  return { progress, loading, error, saveAttempt };
}
