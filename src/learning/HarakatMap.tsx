import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { listAllContent } from '@/lib/db';
import { useProgress } from '@/learning/useProgress';
import { LetterMap, type MapStop } from '@/learning/LetterMap';
import { HARAKAT } from '@/lesson/harakat';
import { unlockAudio } from '@/lesson/audio';
import { ar } from '@/i18n/ar';
import type { Content } from '@/lib/types';

/**
 * The حركات path, on the same road the letters use. All four stops are open:
 * الفتحة، الكسرة، الضمة، السكون, in that order.
 *
 * Stars and done marks come from the progress table through the haraka's own
 * row in the content table, so the road behaves exactly like the letters.
 */
export function HarakatMap() {
  const { childId } = useParams<{ childId: string }>();
  const navigate = useNavigate();
  const { progress } = useProgress(childId ?? '');
  const [rows, setRows] = useState<Content[]>([]);

  useEffect(() => {
    listAllContent()
      .then((all) => setRows(all.filter((r) => r.kind === 'haraka')))
      .catch(() => undefined);
  }, []);

  const rowFor = (key: string) =>
    rows.find((r) => (r.title ?? '').trim() === key) ?? null;

  const stops: MapStop[] = HARAKAT.map((h) => {
    const row = rowFor(h.key);
    const mine = row ? progress.filter((p) => p.content_id === row.id) : [];
    return {
      key: h.key,
      label: h.name,
      contentId: row?.id ?? h.key,
      contentIds: row ? [row.id] : [],
      done: mine.some((p) => p.status === 'done'),
      stars: Math.max(0, ...mine.map((p) => p.stars)),
    };
  });

  return (
    <LetterMap
      stops={stops}
      coming={[]}
      title={ar.pathHarakat}
      onPick={(stop) => {
        unlockAudio();
        navigate(`/app/kid/${childId}/harakat/${stop.key}`);
      }}
      onBack={() => navigate(`/app/kid/${childId}/play/letters`, { replace: true })}
    />
  );
}
