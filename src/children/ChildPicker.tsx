import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Lock, ArrowLeft, Camera } from 'lucide-react';
import { listChildren, setChildMode, updateChildAvatar } from '@/lib/db';
import { photoToDataUrl } from '@/children/photo';
import { useAuth } from '@/auth/AuthProvider';
import { Button, ErrorNote, Loading } from '@/components/ui';
import { ar } from '@/i18n/ar';
import type { Child } from '@/lib/types';

export function ChildPicker() {
  const { parent } = useAuth();
  const navigate = useNavigate();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingPhotoFor, setSavingPhotoFor] = useState<string | null>(null);

  const reload = async (parentId: string) => {
    const rows = await listChildren(parentId);
    setChildren(rows);
  };

  useEffect(() => {
    if (!parent) return;
    listChildren(parent.id)
      .then(setChildren)
      .catch(() => setError(ar.genericError))
      .finally(() => setLoading(false));
  }, [parent]);

  const enterChild = async (childId: string) => {
    try {
      // Entering never blocks on a PIN: the exit screen lets the parent out
      // and asks for a PIN there if one is not set yet.
      await setChildMode(childId, true);
      navigate(`/app/kid/${childId}`, { replace: true });
    } catch {
      setError(ar.genericError);
    }
  };

  const addPhoto = async (childId: string, file: File | null | undefined) => {
    if (!file || !parent) return;
    setError(null);
    setSavingPhotoFor(childId);
    try {
      const dataUrl = await photoToDataUrl(file);
      await updateChildAvatar(childId, dataUrl);
      await reload(parent.id);
    } catch {
      setError(ar.photoFailed);
    } finally {
      setSavingPhotoFor(null);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="mx-auto min-h-screen max-w-3xl bg-cream px-6 py-8">
      <h1 className="font-naskh text-3xl font-bold text-navy">{ar.childPickerTitle}</h1>
      <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3">
        {children.map((c) => (
          <div key={c.id} className="rounded-card bg-card p-4 text-center shadow-soft">
            <button
              onClick={() => enterChild(c.id)}
              className="w-full transition active:scale-95"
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
            </button>
            <label className="mt-2 inline-flex cursor-pointer items-center gap-1 font-ui text-sm text-primary underline">
              <Camera className="h-4 w-4" />
              {savingPhotoFor === c.id ? ar.loading : c.avatar ? ar.changePhoto : ar.addPhoto}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={savingPhotoFor === c.id}
                onChange={(e) => addPhoto(c.id, e.target.files?.[0])}
              />
            </label>
          </div>
        ))}
        <button
          onClick={() => navigate('/app/add-child')}
          className="rounded-card bg-sand p-4 text-center shadow-soft transition active:scale-95"
        >
          <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-2xl bg-tint">
            <Plus className="h-12 w-12 text-primary" />
          </div>
          <p className="mt-3 font-ui text-lg font-bold text-navy">{ar.addChildTile}</p>
        </button>
      </div>
      <div className="mt-6">
        <ErrorNote message={error} />
      </div>
      <div className="mt-8">
        <Button onClick={() => navigate('/app/parent')} variant="secondary" className="h-12 px-6">
          <span className="flex items-center gap-2">
            <ArrowLeft className="h-5 w-5" />
            {ar.dashboardTitle}
          </span>
        </Button>
      </div>
      <p className="mt-4 flex items-center gap-2 font-ui text-sm text-muted">
        <Lock className="h-4 w-4" />
        {ar.pinProtectLine}
      </p>
    </div>
  );
}
