/**
 * M9 WP0: the paths of the learning layer, as data. `App.tsx` maps a `M9Page` to its lazy component;
 * `m9Route` is pure so a test walks every path. Rule ids may hold a slash (`cr/7-1-4-1`), so the
 * `/show` suffix is stripped first.
 */
export type M9Page =
  | 'meta'
  | 'meta-matchups'
  | 'meta-guide'
  | 'learn'
  | 'learn-play'
  | 'drills'
  | 'drill-run'
  | 'rules'
  | 'rules-entry'
  | 'rules-show'
  | 'progress'
  | 'train'
  | 'train-line';

export interface M9Match {
  page: M9Page;
  /** Full-screen like `/play`: no header or footer. */
  full: boolean;
}

const norm = (p: string) => p.replace(/\/+$/, '') || '/';

export function m9Route(rawPath: string): M9Match | null {
  const p = norm(rawPath);
  const seg = p.split('/').filter(Boolean);
  const [head, a, b] = seg;
  const some = (page: M9Page, full = false): M9Match => ({ page, full });
  switch (head) {
    case 'meta':
      if (seg.length === 1) return some('meta');
      if (seg.length === 2) return some(a === 'matchups' ? 'meta-matchups' : 'meta-guide');
      return null;
    case 'learn':
      // `/learn/<lesson>/play`: its scenes on the mat, full-screen. The rest is one stage: the next
      // lesson, `/learn/<lesson>`, and `/learn/<lesson>/done`.
      return seg.length === 3 && b === 'play' ? some('learn-play', true) : some('learn');
    case 'drills':
      // (`/drills/<drill>` is the same page with that drill on it.)
      if (seg.length <= 2) return some('drills');
      if (seg.length === 3 && b === 'run') return some('drill-run', true);
      return null;
    case 'rules':
      if (seg.length === 1) return some('rules');
      if (seg[seg.length - 1] === 'show' && seg.length >= 3) return some('rules-show', true);
      return some('rules-entry');
    case 'progress':
      return seg.length === 1 ? some('progress') : null;
    case 'train':
      // `/train`, `/train/<deck>` and `/train/<deck>/<opponent Leader>`
      if (seg.length <= 3) return some('train');
      // `/train/<deck>/lines/<lesson>`: a board lesson, full-screen like a drill
      return seg.length === 4 && b === 'lines' ? some('train-line', true) : null;
    default:
      return null;
  }
}

/** The id in `/rules/<id>` and `/rules/<id>/show`: `cr/7-1-4-1`, `RL-18`, `item/17`. */
export function ruleIdOf(rawPath: string): string {
  const seg = norm(rawPath).split('/').filter(Boolean).slice(1);
  if (seg[seg.length - 1] === 'show') seg.pop();
  return seg.map(decodeURIComponent).join('/');
}
