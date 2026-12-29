/**
 * The official starter decks, fetched when something needs them: a deck picker, or a deck id that
 * names one (`starter:st15`, `starter:st10-ST10-002`). The lists are a file of their own
 * (starter-data.ts), so the Play page does not carry them; `deckById` finds them once they are here.
 */
import { useEffect, useSyncExternalStore } from 'react';
import type { DeckOption } from '../play/setup/decks.ts';

/** "ST-01 · Straw Hat Crew · Monkey.D.Luffy · Red": a starter deck in a menu, with its Leader if the name does not say it. */
export const starterLabel = (d: StarterOption): string => {
  const title = d.title ?? d.name;
  return [title, ...(title.includes(d.leaderName) ? [] : [d.leaderName]), d.colors.join('/')].join(
    ' · ',
  );
};

/** "ST-01 · Straw Hat Crew · Red": the product and its color, for a line under the Leader's name. */
export function starterBuild(d: StarterOption): string {
  const colors = d.colors.join('/');
  return d.name.toLowerCase().includes(colors.toLowerCase()) ? d.name : `${d.name} · ${colors}`;
}

/** What a search reads: "ST-15", "ST15" and "15" all find it, as do its name, Leader and colors. */
export const starterText = (d: StarterOption): string =>
  `${d.set} ${d.set.replace('-', '')} ${d.product} ${d.leaderName} ${d.leader} ${d.colors.join(' ')} starter`;

/** The archetype value of the starter decks in the pickers, and the start of their ids. */
export const STARTER = 'starter';
export const isStarterDeck = (d: DeckOption): d is StarterOption => d.archetype === STARTER;
export const isStarter = (id: string): boolean => id.startsWith(`${STARTER}:`);

export interface StarterOption extends DeckOption {
  /** "ST-15". */
  set: string;
  /** The product's full name: "Starter Deck 15: RED Edward.Newgate". */
  product: string;
  leaderName: string;
}

type State = 'none' | 'ready' | 'failed';
const NONE: readonly StarterOption[] = [];
let options: readonly StarterOption[] = NONE;
let state: State = 'none';
let problem: unknown = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** Fetches the lists once; a fetch that failed is tried again the next time. Never rejects. */
export function loadStarters(): Promise<void> {
  loading ??= import('./starter-data.ts')
    .then(
      (m) => {
        options = m.STARTER_DECKS;
        state = 'ready';
      },
      (e: unknown) => {
        problem = e;
        state = 'failed';
        loading = null;
      },
    )
    .then(() => listeners.forEach((l) => l()));
  return loading;
}

/** The starter decks fetched so far: empty until `loadStarters` is done. */
export const starterOptions = (): readonly StarterOption[] => options;
export const startersState = (): State => state;
/** Why the last fetch failed. */
export const startersProblem = (): unknown => problem;
export const starterById = (id: string): StarterOption | undefined =>
  options.find((d) => d.id === id);

/** The starter decks, for a list of decks: asks for them, and shows them when they are here. */
export function useStarters(): readonly StarterOption[] {
  useEffect(() => void loadStarters(), []);
  return useSyncExternalStore(subscribe, starterOptions, () => NONE);
}

export const useStartersState = (): State =>
  useSyncExternalStore(subscribe, startersState, () => 'none');
