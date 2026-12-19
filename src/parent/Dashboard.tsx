import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, CheckCircle2, Star } from 'lucide-react';
import { listChildren, listChildProgress, listAllContent, joinClass } from '@/lib/db';
import { useAuth } from '@/auth/AuthProvider';
import { PinSettings } from '@/parent/PinSettings';
import { Button, Card, ErrorNote, Loading } from '@/components/ui';
import { baseLetter } from '@/learning/SubjectItems';
import { ar } from '@/i18n/ar';
import type { Child, Progress, Content } from '@/lib/types';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

interface LetterLine {
  letter: string;
  wrong: number;
  stars: number;
  when: string;
}

function letterOf(contentAll: Content[], contentId: string) {
  const row = contentAll.find((c) => c.id === contentId);
  return baseLetter(row?.title) || baseLetter(row?.letter) || '';
}

/** One line per letter, not per database row: the four positional forms of a
 * letter are four rows, and a parent reading a report wants the letter once. */
function linesFrom(rows: Progress[], contentAll: Content[]): LetterLine[] {
  const byLetter = new Map<string, LetterLine>();
  for (const p of rows) {
    const letter = letterOf(contentAll, p.content_id);
    if (!letter) continue;
    const prev = byLetter.get(letter);
    byLetter.set(letter, {
      letter,
      wrong: (prev?.wrong ?? 0) + p.wrong,
      stars: Math.max(prev?.stars ?? 0, p.stars),
      when: prev && prev.when > p.last_seen_at ? prev.when : p.last_seen_at,
    });
  }
  return [...byLetter.values()];
}

export function Dashboard() {
  const { parent, logout } = useAuth();
  const navigate = useNavigate();
  const [children, setChildren] = useState<Child[]>([]);
  const [progressByChild, setProgressByChild] = useState<Record<string, Progress[]>>({});
  const [contentAll, setContentAll] = useState<Content[]>([]);
  const [classCode, setClassCode] = useState('');
  const [joinMsg, setJoinMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);

  useEffect(() => {
    if (!parent) return;
    (async () => {
      try {
        const kids = await listChildren(parent.id);
        setChildren(kids);
        // Every stage, so the count covers what the child can actually reach.
        const allContent = await listAllContent();
        setContentAll(allContent);
        const map: Record<string, Progress[]> = {};
        for (const kid of kids) {
          map[kid.id] = await listChildProgress(kid.id);
        }
        setProgressByChild(map);
      } catch {
        setError(ar.genericError);
      } finally {
        setLoading(false);
      }
    })();
  }, [parent]);

  const doJoinClass = async () => {
    if (!selectedChild || !classCode.trim()) return;
    setJoinMsg(null);
    setError(null);
    try {
      await joinClass(classCode.trim(), selectedChild.id);
      setJoinMsg(ar.joinedOk);
    } catch {
      setError(ar.joinCodeError);
    }
  };

  if (loading) return <Loading />;

  const kid = selectedChild ?? children[0] ?? null;
  const progress = kid ? progressByChild[kid.id] ?? [] : [];
  const letters = [...new Set(contentAll.filter((c) => c.kind === 'letter').map((c) => baseLetter(c.title) || baseLetter(c.letter)))].filter(Boolean);
  const doneRows = progress.filter((p) => p.status === 'done');
  const doneLetters = new Set(doneRows.map((p) => letterOf(contentAll, p.content_id)).filter(Boolean));
  const pct = letters.length ? Math.round((doneLetters.size / letters.length) * 100) : 0;

  const weekStart = Date.now() - WEEK_MS;
  const thisWeek = linesFrom(
    doneRows.filter((p) => new Date(p.last_seen_at).getTime() >= weekStart),
    contentAll,
  ).sort((a, b) => (a.when < b.when ? 1 : -1));

  // Only letters the child actually worked on can be "needing practice": a row
  // that exists without a real attempt would put a letter he never opened in
  // front of a parent as a weakness.
  // A row counts as attempted only when the child really answered something on
  // it: seeded or half-written rows must never appear as a weakness.
  const attempted = progress.filter((p) => (p.attempts ?? 0) > 0);
  const toPractise = linesFrom(attempted.filter((p) => p.wrong > p.correct), contentAll)
    .sort((a, b) => b.wrong - a.wrong)
    .slice(0, 6);

  const stars = [...doneLetters].reduce((sum, letter) => {
    const rows = progress.filter((p) => letterOf(contentAll, p.content_id) === letter);
    return sum + Math.max(0, ...rows.map((p) => p.stars));
  }, 0);

  const weekSeconds = progress
    .filter((p) => new Date(p.last_seen_at).getTime() >= weekStart)
    .reduce((sum, p) => sum + (p.seconds ?? 0), 0);
  const weekMinutes = Math.round(weekSeconds / 60);

  const lastPlayed = progress.reduce<string | null>(
    (latest, p) => (!latest || p.last_seen_at > latest ? p.last_seen_at : latest),
    null,
  );
  const dayLabel = (iso: string) =>
    new Date(iso).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });

  return (
    <div dir="rtl" className="mx-auto min-h-screen max-w-3xl bg-cream px-6 py-8">
      <div className="flex items-center justify-between">
        <h1 className="font-naskh text-3xl font-bold text-navy">
          {ar.reportOf} {kid?.name ?? ''}
        </h1>
        <Button onClick={logout} variant="secondary" className="h-11 px-5">
          <span className="flex items-center gap-2">
            <LogOut className="h-5 w-5" />
            {ar.signOut}
          </span>
        </Button>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {children.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedChild(c)}
            className={`rounded-full px-5 py-2 font-ui font-bold transition ${
              kid?.id === c.id ? 'bg-primary text-white' : 'bg-sand text-navy'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {kid ? (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card className="flex flex-col items-center justify-center p-4">
              <span className="font-ui text-3xl font-bold text-primary">{thisWeek.length}</span>
              <span className="mt-1 text-center font-ui text-xs font-bold text-muted">
                {ar.statWeek}
              </span>
            </Card>
            <Card className="flex flex-col items-center justify-center p-4">
              <span className="font-ui text-3xl font-bold text-orange">{toPractise.length}</span>
              <span className="mt-1 text-center font-ui text-xs font-bold text-muted">
                {ar.statPractice}
              </span>
            </Card>
            <Card className="flex flex-col items-center justify-center p-4">
              <span className="flex items-center gap-1 font-ui text-3xl font-bold text-navy">
                {stars}
                <Star className="h-5 w-5 text-orange" />
              </span>
              <span className="mt-1 text-center font-ui text-xs font-bold text-muted">
                {ar.starsTotal}
              </span>
            </Card>
            <Card className="flex flex-col items-center justify-center p-4">
              <span className="font-ui text-3xl font-bold text-navy">
                {weekMinutes > 0 ? weekMinutes : '—'}
              </span>
              <span className="mt-1 text-center font-ui text-xs font-bold text-muted">
                {weekMinutes > 0 ? ar.minutesCard : ar.noMinutesYet}
              </span>
            </Card>
          </div>

          <Card className="mt-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-ui text-lg font-bold text-navy">{ar.overallPath}</h2>
              <span className="font-ui text-sm font-bold text-muted">
                {doneLetters.size} {ar.mapOf} {letters.length}
              </span>
            </div>
            <div className="mt-3 h-4 w-full overflow-hidden rounded-full bg-sand">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-3 font-ui text-sm text-muted">
              {ar.lastPlayed}: {lastPlayed ? dayLabel(lastPlayed) : ar.neverPlayed}
            </p>
          </Card>

          <Card className="mt-4 p-6">
            <h2 className="font-ui text-lg font-bold text-navy">{ar.doneThisWeek}</h2>
            {thisWeek.length === 0 ? (
              <p className="mt-3 font-ui text-sm text-muted">{ar.noWeekDone}</p>
            ) : (
              <ul className="mt-4 flex flex-wrap gap-3">
                {thisWeek.map((x) => (
                  <li
                    key={x.letter}
                    className="flex items-center gap-2 rounded-full bg-tint px-4 py-2"
                  >
                    <span className="font-naskh text-2xl font-bold text-navy">{x.letter}</span>
                    <span className="font-ui text-xs text-muted">{dayLabel(x.when)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="mt-4 p-6">
            <h2 className="font-ui text-lg font-bold text-navy">{ar.lettersToPractise}</h2>
            {toPractise.length === 0 ? (
              <p className="mt-3 font-ui text-sm text-muted">{ar.noLettersToPractise}</p>
            ) : (
              <ul className="mt-4 space-y-2">
                {toPractise.map((x) => (
                  <li key={x.letter} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-3">
                      <span className="font-naskh text-3xl font-bold text-navy">{x.letter}</span>
                      <span className="font-ui text-xs text-muted">
                        {ar.practiceCount}: {x.wrong}
                      </span>
                    </span>
                    <span className="flex items-center gap-1 font-ui text-sm font-bold text-orange">
                      {x.stars}
                      <Star className="h-4 w-4" />
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Button onClick={() => navigate(`/app/kid/${kid.id}/play/letters`)} className="mt-6 h-12 w-full">
              {ar.practiseNow}
            </Button>
          </Card>

          <p className="mt-3 px-2 font-ui text-xs text-muted">{ar.weekReportNote}</p>
          <p className="mt-1 px-2 font-ui text-xs text-muted">{ar.timeNote}</p>

          <div className="mt-6">
            <PinSettings childId={kid.id} />
          </div>

          <Card className="mt-6 p-6">
            <h2 className="font-ui text-lg font-bold text-navy">{ar.classCodeLabel}</h2>
            <input
              dir="ltr"
              value={classCode}
              onChange={(e) => setClassCode(e.target.value)}
              className="mt-3 w-full rounded-2xl border border-sand bg-white px-4 py-3 font-ui text-navy outline-none focus:border-primary"
            />
            <Button onClick={doJoinClass} className="mt-4 h-12 w-full">
              {ar.joinClass}
            </Button>
            {joinMsg && (
              <p className="mt-3 flex items-center gap-2 font-ui text-sm text-primary">
                <CheckCircle2 className="h-4 w-4" />
                {joinMsg}
              </p>
            )}
          </Card>
        </>
      ) : (
        <p className="mt-10 font-ui text-lg text-muted">{ar.noChildren}</p>
      )}

      <div className="mt-6">
        <ErrorNote message={error} />
      </div>
    </div>
  );
}
