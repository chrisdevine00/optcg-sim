/**
 * Slice 7 (design direction, decision D1): three looks the owner compares on Home and the board.
 * A preview tool, not a setting. `?look=table|mat|ink` turns one on for this tab; `?look=off` or the
 * bar's "Off" returns to the shipped look. Nothing here loads unless a look is on.
 */
export const LOOKS = [
  { id: 'table', name: 'Shop table' },
  { id: 'mat', name: 'Playmat' },
  { id: 'ink', name: 'Ink' },
] as const;
export type Look = (typeof LOOKS)[number]['id'];

const KEY = 'optcg.look.preview';
const isLook = (v: string | null): v is Look => LOOKS.some((l) => l.id === v);

export function currentLook(): Look | null {
  try {
    const v = sessionStorage.getItem(KEY);
    return isLook(v) ? v : null;
  } catch {
    return null;
  }
}

let themeBefore: string | undefined;

function apply(look: Look | null) {
  const root = document.documentElement;
  if (look) root.dataset.look = look;
  else delete root.dataset.look;
  // "Ink" is a light look: the parts of the app that key off the theme follow it.
  if (look === 'ink') {
    themeBefore ??= root.dataset.theme ?? '';
    root.dataset.theme = 'light';
  } else if (themeBefore !== undefined) {
    if (themeBefore) root.dataset.theme = themeBefore;
    else delete root.dataset.theme;
    themeBefore = undefined;
  }
}

function set(look: Look | null) {
  try {
    if (look) sessionStorage.setItem(KEY, look);
    else sessionStorage.removeItem(KEY);
  } catch {
    // Private mode: the look lasts until the page is reloaded.
  }
  // Home is a different page under a look, so the change is a reload, without the parameter.
  const url = new URL(location.href);
  url.searchParams.delete('look');
  location.replace(url);
}

function bar(look: Look) {
  const el = document.createElement('div');
  el.className = 'lookbar';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Design direction preview');
  const add = (label: string, to: Look | null) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    if (to === look) b.setAttribute('aria-pressed', 'true');
    b.addEventListener('click', () => set(to));
    el.append(b);
  };
  for (const l of LOOKS) add(l.name, l.id);
  add('Off', null);
  document.body.append(el);
}

/** Called once at startup, before the first render. */
export function initLook() {
  const asked = new URLSearchParams(location.search).get('look');
  if (asked !== null) {
    try {
      if (isLook(asked)) sessionStorage.setItem(KEY, asked);
      else sessionStorage.removeItem(KEY);
    } catch {
      // As above.
    }
  }
  const look = isLook(asked) ? asked : asked === null ? currentLook() : null;
  if (!look) return;
  apply(look);
  void import('./looks.css');
  bar(look);
}
