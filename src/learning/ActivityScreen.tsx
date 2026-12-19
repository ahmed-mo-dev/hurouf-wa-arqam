import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Volume2, Star } from 'lucide-react';
import { getContent } from '@/lib/db';
import { useProgress } from '@/learning/useProgress';
import { shouldRepeat } from '@/learning/adapt';
import { Loading } from '@/components/ui';
import { playClip } from '@/lesson/audio';
import { ar } from '@/i18n/ar';
import type { Content } from '@/lib/types';

export function ActivityScreen() {
  const { childId, contentId } = useParams<{ childId: string; contentId: string }>();
  const navigate = useNavigate();
  const { saveAttempt } = useProgress(childId ?? '');
  const [item, setItem] = useState<Content | null>(null);
  const [choices, setChoices] = useState<Content[]>([]);
  const [wrongStreak, setWrongStreak] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'good' | 'retry'>('none');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!contentId) return;
    getContent(contentId).then(async (c) => {
      setItem(c);
      if (c) {
        const { listContent } = await import('@/lib/db');
        const all = await listContent(c.stage);
        const sameKind = all.filter((x) => x.kind === c.kind && x.id !== c.id).slice(0, 2);
        setChoices(shuffle([c, ...sameKind]));
      }
      setLoading(false);
    });
  }, [contentId]);

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const audio = item?.audio_url ?? null;

  // The activity's sound starts with the screen, not with a tap.
  useEffect(() => {
    if (!audio) return;
    void playClip(audio, { restart: false });
  }, [audio]);

  if (loading || !item) return <Loading />;

  const playAudio = () => {
    if (!audio) return;
    void playClip(audio);
  };

  const answer = async (choice: Content) => {
    const correct = choice.id === item.id;
    if (correct) {
      setFeedback('good');
      await saveAttempt({ contentId: item.id, correct: true, stars: 1, status: 'done' });
      setWrongStreak(0);
      playAudio();
      setTimeout(() => navigate(`/app/kid/${childId}/play`, { replace: true }), 1500);
    } else {
      setFeedback('retry');
      await saveAttempt({ contentId: item.id, correct: false, stars: 0, status: 'started' });
      const next = shouldRepeat(wrongStreak + 1) ? wrongStreak + 1 : wrongStreak + 1;
      setWrongStreak(next);
      playAudio();
      setTimeout(() => setFeedback('none'), 1500);
    }
  };

  return (
    <div dir="rtl" className="flex min-h-screen flex-col items-center justify-center bg-cream px-6">
      {audio && (
        <button
          onClick={playAudio}
          aria-label={ar.listenSound}
          className="flex h-28 w-28 items-center justify-center rounded-full bg-orange text-white shadow-soft transition active:scale-95"
        >
          <Volume2 className="h-14 w-14" />
        </button>
      )}
      <div className="mt-8 grid grid-cols-2 gap-6">
        {choices.map((choice) => (
          <button
            key={choice.id}
            onClick={() => answer(choice)}
            className="flex h-52 w-40 flex-col items-center justify-center gap-3 rounded-card bg-card shadow-soft transition active:scale-95"
          >
            {choice.image_url && (
              <img src={choice.image_url} alt={choice.title} className="h-28 w-28 rounded-2xl object-cover" />
            )}
            <span className="font-naskh text-4xl font-bold text-navy">
              {choice.kind === 'letter' || choice.kind === 'number' ? choice.letter ?? choice.title : choice.title}
            </span>
          </button>
        ))}
      </div>
      {feedback === 'good' && (
        <p className="mt-8 flex items-center gap-2 font-ui text-2xl font-bold text-primary">
          <Star className="h-8 w-8 text-orange" />
          {ar.praiseGood}
        </p>
      )}
      {feedback === 'retry' && (
        <p className="mt-8 font-ui text-2xl font-bold text-navy">{ar.praiseTryAgain}</p>
      )}
    </div>
  );
}
