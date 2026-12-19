/**
 * One audio element for the whole app.
 *
 * A phone will not make a sound until the child has touched the screen once.
 * The tap that opens a lesson is that touch, so `unlockAudio()` runs inside it:
 * it plays a silent frame through this one element, and from then on the same
 * element may play any clip without another tap. Safari refuses a fresh element
 * created later, which is why every clip in the app goes through this one.
 *
 * Nothing here makes a voice of its own: a clip is a recorded file, and when
 * there is no file the caller falls back to the small pop from sfx.
 */
const SILENT =
  'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YSADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';

let el: HTMLAudioElement | null = null;
let unlocked = false;
/** A clip waiting for the current one to finish, so a tap can cancel it. */
let cancelPending: (() => void) | null = null;

function element(): HTMLAudioElement {
  if (!el) {
    el = new Audio();
    el.preload = 'auto';
    el.setAttribute('playsinline', '');
  }
  return el;
}

/** Call this inside a tap that leads into a lesson, before navigating. */
export function unlockAudio() {
  const a = element();
  if (unlocked) return;
  unlocked = true;
  try {
    a.src = SILENT;
    const p = a.play();
    if (p && p.then) p.then(() => a.pause()).catch(() => undefined);
  } catch {
    // the next real clip will try again
  }
}

/** Play one clip. Returns false when the phone refused, so the caller can
 * leave a speaker button on screen instead of waiting for a tap that never
 * comes. */
export async function playClip(
  url: string | null | undefined,
  opts: { restart?: boolean } = {},
): Promise<boolean> {
  if (!url) return false;
  const a = element();
  try {
    // A screen that opens right after the tap that spoke this same clip must
    // not cut it off and start it again: the child would hear a stutter.
    if (a.src.endsWith(url) && opts.restart === false && !a.paused) return true;
    a.pause();
    if (!a.src.endsWith(url)) a.src = url;
    a.currentTime = 0;
    await a.play();
    return true;
  } catch {
    return false;
  }
}

/**
 * Play a clip once the one already playing has finished, so a screen that
 * opens right after the tap that spoke the letter does not cut it off.
 */
export function playAfterCurrent(url: string | null | undefined) {
  if (!url) return;
  const a = element();
  if (a.paused || !a.src) {
    void playClip(url);
    return;
  }
  let timer = 0;
  const go = () => {
    cancelPending = null;
    a.removeEventListener('ended', go);
    a.removeEventListener('error', go);
    window.clearTimeout(timer);
    void playClip(url);
  };
  cancelPending = () => {
    a.removeEventListener('ended', go);
    a.removeEventListener('error', go);
    window.clearTimeout(timer);
    cancelPending = null;
  };
  a.addEventListener('ended', go);
  a.addEventListener('error', go);
  timer = window.setTimeout(go, 6000);
}

/** Drop a queued clip: the child has chosen something else. */
export function cancelQueued() {
  cancelPending?.();
}

export function stopClip() {
  try {
    el?.pause();
  } catch {
    // nothing was playing
  }
}
