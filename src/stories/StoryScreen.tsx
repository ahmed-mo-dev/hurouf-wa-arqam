import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { stories } from '@/stories/stories';
import { Mascot } from '@/lesson/Mascot';
import { ar } from '@/i18n/ar';
import '@/lesson/lesson.css';

export function StoryScreen() {
  const { childId, storyId } = useParams<{ childId: string; storyId: string }>();
  const navigate = useNavigate();
  const story = stories.find((s) => s.id === storyId);
  const [page, setPage] = useState(0);
  const [tapped, setTapped] = useState(false);

  if (!story) {
    return (
      <div dir="rtl" className="flex min-h-screen flex-col items-center justify-center gap-6 bg-cream px-6">
        <p className="font-ui text-xl font-bold text-navy">{ar.emptySubject}</p>
        <button
          onClick={() => navigate(`/app/kid/${childId}/play/stories`, { replace: true })}
          className="flex h-16 items-center justify-center rounded-full bg-primary px-8 font-ui text-xl font-bold text-white shadow-soft"
        >
          {ar.back}
        </button>
      </div>
    );
  }

  const last = page === story.pages.length - 1;
  const current = story.pages[page];
  const isLetter = /[\u0600-\u06FF]/.test(current.art) && current.art.length === 1;

  const next = () => {
    setTapped(false);
    if (!last) setPage((p) => p + 1);
  };

  return (
    <div dir="rtl" className="flex min-h-[100dvh] flex-col bg-cream px-5 pb-8 pt-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(`/app/kid/${childId}/play/stories`, { replace: true })}
          aria-label={ar.back}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-card shadow-soft transition active:scale-95"
        >
          <ArrowRight className="h-7 w-7 text-navy" />
        </button>
        <p className="font-ui text-lg font-bold text-navy">{story.title}</p>
      </div>

      <div className="mt-4 flex justify-center gap-2">
        {story.pages.map((_, i) => (
          <span
            key={i}
            className={`h-2 rounded-full transition-all ${
              i === page ? 'w-8 bg-primary' : i < page ? 'w-2 bg-primary/50' : 'w-2 bg-sand'
            }`}
          />
        ))}
      </div>

      <div className={`mt-6 flex flex-1 flex-col items-center justify-center rounded-card ${story.tint} p-6 shadow-soft`}>
        <button
          onClick={() => setTapped(true)}
          aria-label={current.tap}
          className={`flex h-40 w-40 items-center justify-center rounded-full bg-card/80 shadow-soft transition active:scale-90 ${
            tapped ? 'animate-[pop_420ms_ease-out]' : ''
          }`}
        >
          <span className={`${isLetter ? 'font-naskh text-8xl font-bold text-primary' : 'text-8xl'} leading-none`}>
            {current.art}
          </span>
        </button>
        <p className="mt-6 text-center font-naskh text-2xl font-bold leading-relaxed text-navy">
          {current.text}
        </p>
        <p className="mt-3 text-center font-ui text-sm font-bold text-navy/50">
          {tapped ? '✓' : current.tap}
        </p>
      </div>

      {last ? (
        <div className="mt-6 flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <Star className="h-7 w-7 text-orange" />
            <span className="font-ui text-lg font-bold text-navy">{ar.praiseGood}</span>
            <Mascot size={44} />
          </div>
          <button
            onClick={() => {
              setPage(0);
              setTapped(false);
            }}
            className="flex h-14 w-full items-center justify-center rounded-full bg-card font-ui text-lg font-bold text-navy shadow-soft transition active:scale-95"
          >
            {ar.playAgain}
          </button>
          <button
            onClick={() => navigate(`/app/kid/${childId}/play/stories`, { replace: true })}
            className="flex h-16 w-full items-center justify-center rounded-full bg-primary font-ui text-xl font-bold text-white shadow-soft transition active:scale-95"
          >
            {ar.back}
          </button>
        </div>
      ) : (
        <button
          onClick={next}
          className="mt-6 flex h-16 w-full items-center justify-center rounded-full bg-primary font-ui text-xl font-bold text-white shadow-soft transition active:scale-95"
        >
          كمان
        </button>
      )}
    </div>
  );
}
