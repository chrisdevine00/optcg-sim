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
  /** Short facts about the Leader ("Life 4", "Strike"). */
  facts: readonly string[];
  /**
   * The deck, for its playstyle tags, which come first. The intro works them out itself, so the
   * tag rules load with the intro's screen and not on the Play page.
   */
  list?: { main: readonly string[]; id: string; lookup: (id: string) => Card | undefined };
}

/** How long the intro stays before the game starts on its own. */
export const INTRO_MS = 3200;

/**
 * The switch the browser tests use (playwright.config.ts sets it for every test but the intro's
 * own): with `off` stored here a game goes straight to the board. It has no control in the app.
 */
export const INTRO_KEY = 'optcg.intro.v1';

const switchedOn = (key: string): boolean => {
  try {
    return window.localStorage.getItem(key) !== 'off';
  } catch {
    return true;
  }
};

/**
 * Such a switch for the opening dice: with `off` a new game has the seeded coin of before, so a test
 * that counts moves or plays a known seed need not roll. It has no control in the app either.
 */
export const DICE_KEY = 'optcg.dice.v1';
export const diceWanted = (): boolean => switchedOn(DICE_KEY);

/** `intro=0` in the address also starts the game without the intro (a link straight to the board). */
export function introWanted(search: string = window.location.search): boolean {
  if (new URLSearchParams(search).get('intro') === '0') return false;
  return switchedOn(INTRO_KEY);
}

export function leaderFacts(leader: Card | undefined): string[] {
  if (!leader) return [];
  return [leader.colors.join(' / '), `${leader.life} Life`, `${leader.power} power`];
}
