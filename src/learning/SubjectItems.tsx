import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { listAllContent } from '@/lib/db';
import { useProgress } from '@/learning/useProgress';
import { Loading } from '@/components/ui';
import { LetterMap, type MapStop } from '@/learning/LetterMap';
import { StoryList } from '@/stories/StoryList';
import { ar } from '@/i18n/ar';
import { unlockAudio, playClip } from '@/lesson/audio';
import { letterAudio } from '@/lesson/words';
import { numberAudio } from '@/lesson/numbers';
import { examplesFor } from '@/lesson/examples';
import type { Content } from '@/lib/types';

type Subject = 'letters' | 'numbers' | 'stories';

export const kindBySubject: Record<Subject, string[]> = {
  letters: ['letter'],
  numbers: ['number'],
  stories: ['word', 'story', 'picture', 'sound', 'sum'],
};

const activityKinds = ['word', 'story', 'sum'];

export interface Tile {
  key: string;
  label: string;
  contentId: string;
  contentIds: string[];
  route: 'letter' | 'activity';
  order: number;
}

/**
 * One tile per letter (or number, or story), not one tile per database row.
 * The four positional forms of a letter are separate rows of the same letter,
 * so they belong behind one tile; otherwise the grid shows the alphabet three
 * times over.
 */
/** Tatweel (U+0640) is only ever used to show how a letter joins, never part
 * of the letter itself, so it is stripped before a row is matched to a letter. */
export function baseLetter(value: string | null | undefined): string {
  return (value ?? '').replace(/[\u0640\u0280]/g, '').trim();
}

export function groupRows(rows: Content[]): Tile[] {
  const groups = new Map<string, Content[]>();
  for (const row of rows) {
    // For a letter, `title` is the plain letter and `letter` is the glyph of
    // that positional form (ب / بـ / ـبـ), so a letter groups on its title. For
    // a number it is the other way round: `letter` is the digit and `title` is
    // the spoken word (١ / واحد), so a number groups on the digit.
    const key =
      row.kind === 'number'
        ? (row.letter ?? row.title ?? row.id).trim()
        : baseLetter(row.title) || baseLetter(row.letter) || row.id;
    const list = groups.get(key) ?? [];
    list.push(row);
    groups.set(key, list);
  }
  return [...groups.entries()]
    .map(([key, list]) => {
      const sorted = [...list].sort((a, b) => a.sort_order - b.sort_order);
      const first = sorted.find((r) => r.letter_form === 'isolated') ?? sorted[0];
      return {
        key,
        label: key,
        contentId: first.id,
        contentIds: sorted.map((r) => r.id),
        route: (sorted.some((r) => activityKinds.includes(r.kind)) ? 'activity' : 'letter') as
          | 'letter'
          | 'activity',
        order: Math.min(...sorted.map((r) => r.sort_order)),
      };
    })
    .sort((a, b) => a.order - b.order);
}

export function SubjectItems() {
  const { childId, subject } = useParams<{ childId: string; subject: Subject }>();
  const navigate = useNavigate();
  const { progress } = useProgress(childId ?? '');
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const kinds = kindBySubject[subject ?? 'letters'];

  useEffect(() => {
    if (!childId) return;
    let alive = true;
    (async () => {
      try {
        // Content is read across every stage: a letter's positional forms live
        // in different stages, and a stage with nothing in it must never leave
        // the tile blank.
        const every = await listAllContent();
        if (!alive) return;
        setTiles(groupRows(every.filter((c) => kinds.includes(c.kind))));
        setLoading(false);
      } catch (e) {
        console.error('subject items failed', e);
        if (alive) {
          setFailed(true);
          setLoading(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [childId, subject]);

  const goHome = () => navigate(`/app/kid/${childId}/play`, { replace: true });

  if (loading) return <Loading />;

  const stops: MapStop[] = tiles.map((tile) => ({
    key: tile.key,
    label: tile.label,
    contentId: tile.contentId,
    contentIds: tile.contentIds,
    done: progress.some((p) => tile.contentIds.includes(p.content_id) && p.status === 'done'),
    stars: Math.max(
      0,
      ...progress.filter((p) => tile.contentIds.includes(p.content_id)).map((p) => p.stars),
    ),
  }));

  const titles: Record<Subject, string> = {
    letters: ar.subjectLetters,
    numbers: ar.subjectNumbers,
    stories: ar.subjectStories,
  };

  // After the last letter the road does not stop: the حركات path is open.
  if (subject === 'letters') {
    stops.push({
      key: '__harakat',
      label: ar.pathHarakat,
      contentId: '__harakat',
      contentIds: [],
      done: false,
      stars: 0,
    });
  }

  const open = (stop: MapStop) => {
    // The tap that picks a letter is the gesture that unlocks sound, and it is
    // also the moment the letter should say its name: the child hears what he
    // picked before the lesson opens, with no second tap.
    unlockAudio();
    if (stop.key === '__harakat') {
      navigate(`/app/kid/${childId}/harakat`);
      return;
    }
    const tile = tiles.find((t) => t.key === stop.key);
    if (!tile) return;
    if (subject === 'letters') void playClip(letterAudio(tile.key));
    if (subject === 'numbers') void playClip(numberAudio(tile.key));
    // A letter with examples shows them first, then the lesson.
    if (subject === 'letters' && examplesFor(tile.key)) {
      navigate(`/app/kid/${childId}/examples/${tile.contentId}`);
      return;
    }
    navigate(
      `/app/kid/${childId}/${subject === 'letters' ? 'lesson' : tile.route}/${tile.contentId}`,
    );
  };

  // The stories are not content rows yet, so this subject opens the story shelf
  // instead of a path of stops.
  if (subject === 'stories') return <StoryList childId={childId ?? ''} />;

  if (tiles.length === 0) {
    return (
      <div dir="rtl" className="flex min-h-screen flex-col items-center justify-center gap-6 bg-cream px-6">
        <p className="text-center font-ui text-xl font-bold text-navy">
          {failed ? ar.genericError : ar.emptySubject}
        </p>
        <button
          onClick={goHome}
          className="flex h-16 min-w-64 items-center justify-center rounded-full bg-primary px-8 font-ui text-xl font-bold text-white shadow-soft transition active:scale-95"
        >
          {ar.back}
        </button>
      </div>
    );
  }

  return (
    <LetterMap
      stops={stops}
      coming={subject === 'letters' ? [ar.pathWords] : []}
      title={titles[subject ?? 'letters']}
      onPick={open}
      onBack={goHome}
    />
  );
}
