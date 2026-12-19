import { useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { getChildInChildMode } from "@/lib/db";
import { Loading } from "@/components/ui";

/**
 * child_mode lives on the server, so a reload, a closed tab or a second device
 * must land back inside the locked kid home. This gate asks the database which
 * child of the signed-in parent is in child mode and sends every other route
 * there. Only the exit PIN clears the flag (see ExitLock).
 */
export function ChildModeGate({ children }: { children: ReactNode }) {
  const { parent, loading } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false);
  const [lockedChildId, setLockedChildId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (loading) return;
    if (!parent) {
      setLockedChildId(null);
      setChecked(true);
      return;
    }
    (async () => {
      try {
        const id = await getChildInChildMode(parent.id);
        if (!cancelled) setLockedChildId(id);
      } catch {
        if (!cancelled) setLockedChildId(null);
      } finally {
        if (!cancelled) setChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [parent, loading, pathname]);

  useEffect(() => {
    if (!checked || !lockedChildId) return;
    const kidBase = `/app/kid/${lockedChildId}`;
    if (pathname === kidBase || pathname.startsWith(`${kidBase}/`)) return;
    navigate(kidBase, { replace: true });
  }, [checked, lockedChildId, pathname, navigate]);

  if (loading || !checked) return <Loading />;

  return <>{children}</>;
}
