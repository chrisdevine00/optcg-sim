/**
 * What the Play and Watch pages need of the versus intro before it is shown (slice 16). The
 * intro's screen itself (`VersusIntro.tsx`) loads on demand, so it is not on the Play page.
 */
import type { Card } from '@optcg/cards';

export interface VersusSide {
  /** Who plays it: "You", a player's name, "Pirate AI". */
  who: string;
  leader: Card | undefined;
  /** The deck's name ("Franky · Standard"). */
  deck: string;
  /** Short facts, two or three ("Control", "50 cards"). */
  facts: readonly string[];
}

/** How long the intro stays before the game starts on its own. */
export const INTRO_MS = 3200;

/**
 * The switch the browser tests use (playwright.config.ts sets it for every test but the intro's
 * own): with `off` stored here a game goes straight to the board. It has no control in the app.
 */
export const INTRO_KEY = 'optcg.intro.v1';

/** `intro=0` in the address also starts the game without the intro (a link straight to the board). */
export function introWanted(search: string = window.location.search): boolean {
  if (new URLSearchParams(search).get('intro') === '0') return false;
  try {
    return window.localStorage.getItem(INTRO_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function leaderFacts(leader: Card | undefined): string[] {
  if (!leader) return [];
  return [leader.colors.join(' / '), `${leader.life} Life`, `${leader.power} power`];
}
