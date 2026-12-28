/**
 * The Play page's code, asked for ahead by the home screen. Once it is here `/play` renders it at once:
 * `React.lazy` alone would show its empty fallback for a moment first.
 */
import { lazy, type ComponentType } from 'react';

type PlayModule = typeof import('./PlayRoute.tsx');

let loaded: ComponentType | null = null;

export const loadPlay = (): Promise<PlayModule> =>
  import('./PlayRoute.tsx').then((m) => {
    loaded = m.default;
    return m;
  });

const Lazy = lazy(loadPlay);
/** What `/play` renders. Ask once per mount: the answer changes when the code arrives. */
export const playPage = (): ComponentType => loaded ?? Lazy;
