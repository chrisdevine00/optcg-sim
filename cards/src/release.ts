/**
 * The release calendar (`cards/releases.json`) and the one question asked of it: is a card out yet?
 * Dates are `YYYY-MM-DD` in UTC. Nothing here reads the clock unless the caller asks for today.
 */

/** One product of the calendar. */
export interface Product {
  /** `EB-06`, `OP-19`, `PEB-01`: the product part of its card numbers. */
  code: string;
  name: string;
  /** English release date. */
  releaseDate: string;
  /** How many card numbers it has, once known. */
  expectedCards?: number;
  /** Where the date is from. */
  source: string;
  /** Its page name on Limitless, when its cards are read from there (ADR 0015). */
  limitless?: string;
}

export interface Calendar {
  products: Product[];
}

export const todayUtc = (now: Date = new Date()): string => now.toISOString().slice(0, 10);

/** Out on its release day; a card with no date is out. */
export const isReleased = (card: { availableFrom?: string }, today: string): boolean =>
  card.availableFrom === undefined || card.availableFrom <= today;

const DAY_MS = 86_400_000;

/** Products releasing from today up to `days` days ahead. */
export const releasesWithin = (
  products: readonly Product[],
  today: string,
  days: number,
): Product[] => {
  const last = new Date(Date.parse(today) + days * DAY_MS).toISOString().slice(0, 10);
  return products.filter((p) => p.releaseDate >= today && p.releaseDate <= last);
};
