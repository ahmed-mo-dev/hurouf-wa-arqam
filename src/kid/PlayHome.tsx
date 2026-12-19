import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { LetterText, Hash, BookOpen } from 'lucide-react';
import { listAllContent } from '@/lib/db';
import { useProgress } from '@/learning/useProgress';
import { groupRows, kindBySubject } from '@/learning/SubjectItems';
import { ar } from '@/i18n/ar';
import type { Content } from '@/lib/types';

export function PlayHome() {
  const { childId } = useParams<{ childId: string }>();
  const navigate = useNavigate();
  const { progress } = useProgress(childId ?? '');
  const [content, setContent] = useState<Content[]>([]);

  useEffect(() => {
    let alive = true;
    listAllContent()
      .then((rows) => {
        if (alive) setContent(rows);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const counts = useMemo(() => {
    const out: Record<string, { done: number; total: number }> = {};
    for (const [subject, kinds] of Object.entries(kindBySubject)) {
      const tiles = groupRows(content.filter((c) => kinds.includes(c.kind)));
      out[subject] = {
        total: tiles.length,
        done: tiles.filter((t) =>
          progress.some((p) => t.contentIds.includes(p.content_id) && p.status === 'done'),
        ).length,
      };
    }
    return out;
  }, [content, progress]);

  const tiles = [
    { label: ar.subjectLetters, icon: LetterText, to: 'letters', tint: 'bg-tint' },
    { label: ar.subjectNumbers, icon: Hash, to: 'numbers', tint: 'bg-sand' },
    { label: ar.subjectStories, icon: BookOpen, to: 'stories', tint: 'bg-mint' },
  ];

  return (
    <div dir="rtl" className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 py-10">
      <div className="grid w-full max-w-2xl grid-cols-1 gap-5 sm:grid-cols-3">
        {tiles.map(({ label, icon: Icon, to, tint }) => {
          const c = counts[to];
          return (
            <button
              key={to}
              onClick={() => navigate(`/app/kid/${childId}/play/${to}`)}
              className={`flex h-52 flex-col items-center justify-center gap-4 rounded-card ${tint} shadow-soft transition active:scale-95`}
            >
              <Icon className="h-16 w-16 text-navy" />
              <span className="font-ui text-2xl font-bold text-navy">{label}</span>
              {c && c.total > 0 && (
                <span className="rounded-full bg-card/70 px-3 py-1 font-ui text-sm font-bold text-navy/70">
                  خلّصت {c.done} من {c.total}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-2 font-ui text-sm font-bold text-muted">
        <span className="text-navy">{ar.pathLetters}</span>
        <span>←</span>
        <span className="opacity-45">{ar.pathHarakat}</span>
        <span>←</span>
        <span className="opacity-45">{ar.pathWords}</span>
        <span className="rounded-full bg-card px-2 py-0.5 text-[11px] text-muted shadow-soft">
          {ar.comingSoon}
        </span>
      </div>
    </div>
  );
}
