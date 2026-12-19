import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { LayoutGrid, Sparkles } from 'lucide-react';
import { getChildById, getChildMode, listAllContent, listChildProgress } from '@/lib/db';
import { baseLetter } from '@/learning/SubjectItems';
import { Loading } from '@/components/ui';
import { ar } from '@/i18n/ar';

/**
 * The first letter the child has not finished yet, so the one big button on the
 * kid home always opens a lesson rather than a menu.
 */
interface NextUp {
  id: string;
  glyph: string;
  done: number;
  total: number;
}

async function nextLessonFor(childId: string): Promise<NextUp | null> {
  try {
    const [all, progress] = await Promise.all([listAllContent(), listChildProgress(childId)]);
    const done = new Set(progress.filter((p) => p.status === 'done').map((p) => p.content_id));
    const letters = all
      .filter((c) => c.kind === 'letter' && (c.letter_form ?? 'isolated') === 'isolated')
      .sort((a, b) => a.sort_order - b.sort_order);
    const hit = letters.find((l) => !done.has(l.id)) ?? letters[0];
    if (!hit) return null;
    return {
      id: hit.id,
      glyph: baseLetter(hit.title) || baseLetter(hit.letter),
      done: letters.filter((l) => done.has(l.id)).length,
      total: letters.length,
    };
  } catch {
    return null;
  }
}

export function KidHome() {
  const { childId } = useParams<{ childId: string }>();
  const navigate = useNavigate();
  const [name, setName] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [next, setNext] = useState<NextUp | null>(null);
  const [loading, setLoading] = useState(true);
  const holdTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!childId) return;
    (async () => {
      try {
        // child_mode lives on the server and the gate keeps us here; this screen
        // must never set it back to true, or a slow exit would re-lock the app.
        await getChildMode(childId);
        history.replaceState(null, '', window.location.href);
        const child = await getChildById(childId);
        setName(child?.name ?? null);
        setAvatar(child?.avatar ?? null);
        setNext(await nextLessonFor(childId));
      } catch {
        // If RLS blocks this child, the lock screen still gates everything.
      } finally {
        setLoading(false);
      }
    })();
  }, [childId]);

  // Adult exit: press and hold the child's photo for 1.5s. A small child taps,
  // a parent holds, and the PIN screen is the only thing behind it.
  const startHold = () => {
    cancelHold();
    holdTimer.current = window.setTimeout(() => {
      navigate(`/app/kid/${childId}/exit`);
    }, 1500);
  };

  const cancelHold = () => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  };

  useEffect(() => cancelHold, []);

  if (loading) return <Loading />;

  return (
    <div dir="rtl" className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-cream px-6">
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-tint/40" />
      <div className="pointer-events-none absolute -left-24 bottom-10 h-56 w-56 rounded-full bg-sand/60" />

      <h1 className="relative font-naskh text-4xl font-bold text-navy">
        {ar.kidGreeting} {name}
      </h1>

      <button
        aria-label={ar.backToParent}
        onMouseDown={startHold}
        onMouseUp={cancelHold}
        onMouseLeave={cancelHold}
        onTouchStart={startHold}
        onTouchEnd={cancelHold}
        onTouchCancel={cancelHold}
        onContextMenu={(e) => e.preventDefault()}
        className="relative mt-7 h-48 w-48 overflow-hidden rounded-full bg-tint shadow-soft ring-8 ring-card transition active:scale-95"
      >
        {avatar ? (
          <img src={avatar} alt={name ?? ''} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center font-naskh text-6xl font-bold text-navy/40">
            {name?.[0]}
          </span>
        )}
      </button>

      {next && (
        <div className="relative mt-8 flex w-full max-w-xs items-center justify-between gap-4 rounded-card bg-card px-5 py-4 shadow-soft">
          <div className="text-right">
            <p className="font-ui text-sm font-bold text-muted">{ar.nextLetterCard}</p>
            <p className="mt-1 font-ui text-base font-bold text-navy">
              خلّصت {next.done} من {next.total}
            </p>
          </div>
          <span className="font-naskh text-6xl font-bold leading-none text-primary">
            {next.glyph}
          </span>
        </div>
      )}

      {next && (
        <button
          onClick={() => navigate(`/app/kid/${childId}/lesson/${next.id}`, { replace: true })}
          className="relative mt-5 flex h-20 w-full max-w-xs items-center justify-center gap-3 rounded-full bg-primary px-8 font-ui text-2xl font-bold text-white shadow-soft transition active:scale-95"
        >
          <Sparkles className="h-7 w-7" />
          {ar.startNow}
        </button>
      )}

      <button
        onClick={() => navigate(`/app/kid/${childId}/play`, { replace: true })}
        className="relative mt-4 flex h-16 w-full max-w-xs items-center justify-center gap-3 rounded-full bg-card px-8 font-ui text-xl font-bold text-navy shadow-soft transition active:scale-95"
      >
        <LayoutGrid className="h-6 w-6" />
        {ar.kidPlay}
      </button>
    </div>
  );
}
