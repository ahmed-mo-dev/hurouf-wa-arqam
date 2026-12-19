import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { listClassesForTeacher, listClassChildren, createClass } from '@/lib/db';
import { useAuth } from '@/auth/AuthProvider';
import { Button, Card, ErrorNote, Loading } from '@/components/ui';
import { JoinCodeCard } from '@/teacher/JoinCodeCard';
import { ar } from '@/i18n/ar';
import type { ClassRow, Child } from '@/lib/types';

interface ChildWithStats extends Child {
  done: number;
  lastSeen: string | null;
}

export function ClassHome() {
  const { parent } = useAuth();
  const navigate = useNavigate();
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [activeClass, setActiveClass] = useState<ClassRow | null>(null);
  const [children, setChildren] = useState<ChildWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    if (!parent) return;
    (async () => {
      try {
        const rows = await listClassesForTeacher(parent.id);
        setClasses(rows);
        setActiveClass((prev) => prev ?? rows[0] ?? null);
      } catch {
        setError(ar.genericError);
      } finally {
        setLoading(false);
      }
    })();
  }, [parent]);

  useEffect(() => {
    if (!activeClass) return;
    (async () => {
      try {
        const members = await listClassChildren(activeClass.id);
        const withStats: ChildWithStats[] = [];
        for (const m of members) {
          const { listChildProgress } = await import('@/lib/db');
          const prog = await listChildProgress(m.child_id);
          const done = prog.filter((p) => p.status === 'done').length;
          const lastSeen = prog.reduce<string | null>(
            (latest, p) => (!latest || p.last_seen_at > latest ? p.last_seen_at : latest),
            null,
          );
          withStats.push({ ...m.children, done, lastSeen });
        }
        setChildren(withStats);
      } catch {
        setError(ar.genericError);
      }
    })();
  }, [activeClass]);

  const doCreateClass = async () => {
    if (!parent || !newName.trim()) return;
    try {
      const created = await createClass(parent.id, newName.trim());
      setClasses((prev) => [...prev, created]);
      setActiveClass(created);
      setCreating(false);
      setNewName('');
    } catch {
      setError(ar.genericError);
    }
  };

  const enterChild = async (childId: string) => {
    const { setChildMode } = await import('@/lib/db');
    await setChildMode(childId, true);
    navigate(`/app/kid/${childId}`, { replace: true });
  };

  if (loading) return <Loading />;

  return (
    <div className="mx-auto min-h-screen max-w-3xl bg-cream px-6 py-8">
      <h1 className="font-naskh text-3xl font-bold text-navy">{ar.teacherTitle}</h1>

      {classes.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {classes.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveClass(c)}
              className={`rounded-full px-5 py-2 font-ui font-bold transition ${
                activeClass?.id === c.id ? 'bg-primary text-white' : 'bg-sand text-navy'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {activeClass && (
        <>
          <div className="mt-6">
            <JoinCodeCard code={activeClass.join_code} />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3">
            {children.map((c) => (
              <button
                key={c.id}
                onClick={() => enterChild(c.id)}
                className="rounded-card bg-card p-4 text-center shadow-soft transition active:scale-95"
              >
                <div className="mx-auto h-32 w-32 overflow-hidden rounded-2xl bg-tint">
                  {c.avatar ? (
                    <img src={c.avatar} alt={c.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-naskh text-4xl font-bold text-navy/50">
                      {c.name[0]}
                    </div>
                  )}
                </div>
                <p className="mt-3 font-ui text-lg font-bold text-navy">{c.name}</p>
                <p className="font-ui text-sm text-muted">
                  {ar.stage} {c.current_stage} · {ar.doneCount} {c.done}
                </p>
                <p className="font-ui text-xs text-muted">
                  {c.lastSeen ? `${ar.lastSeen}: ${new Date(c.lastSeen).toLocaleDateString('ar-EG')}` : ar.neverSeen}
                </p>
              </button>
            ))}
            {children.length === 0 && (
              <p className="col-span-full mt-4 text-center font-ui text-lg text-muted">{ar.noChildren}</p>
            )}
          </div>
        </>
      )}

      <Card className="mt-8 p-6">
        {creating ? (
          <div>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={ar.classNameLabel}
              className="w-full rounded-2xl border border-sand bg-white px-4 py-3 font-ui text-navy outline-none focus:border-primary"
            />
            <Button onClick={doCreateClass} className="mt-4 h-12 w-full">
              {ar.save}
            </Button>
          </div>
        ) : (
          <Button onClick={() => setCreating(true)} variant="secondary" className="h-12 w-full">
            <span className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              {ar.createClass}
            </span>
          </Button>
        )}
      </Card>

      <div className="mt-6">
        <ErrorNote message={error} />
      </div>
    </div>
  );
}
