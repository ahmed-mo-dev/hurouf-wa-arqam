import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { stories } from '@/stories/stories';
import { ar } from '@/i18n/ar';

export function StoryList({ childId }: { childId: string }) {
  const navigate = useNavigate();
  return (
    <div dir="rtl" className="min-h-screen bg-cream px-5 pb-16 pt-6">
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={() => navigate(`/app/kid/${childId}/play`, { replace: true })}
          aria-label={ar.back}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-card shadow-soft transition active:scale-95"
        >
          <ArrowRight className="h-7 w-7 text-navy" />
        </button>
        <p className="font-ui text-xl font-bold text-navy">{ar.subjectStories}</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {stories.map((story) => (
          <button
            key={story.id}
            onClick={() => navigate(`/app/kid/${childId}/story/${story.id}`)}
            className={`flex items-center justify-between gap-4 rounded-card ${story.tint} p-5 text-right shadow-soft transition active:scale-95`}
          >
            <span className="flex flex-col gap-1">
              <span className="font-ui text-xl font-bold text-navy">{story.title}</span>
              <span className="font-ui text-sm font-bold text-navy/60">
                {story.focusLabel} · {story.pages.length} صفحات
              </span>
            </span>
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-card/80">
              <BookOpen className="h-8 w-8 text-navy" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
