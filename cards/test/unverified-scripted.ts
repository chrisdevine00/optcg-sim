/**
 * Scripted cards that are NOT verified (ADR 0007 addendum 2026-12-21, DECISIONS 2026-12-21).
 * Each has no English official source: its text was read from the official Japanese card list
 * and/or Limitless, and Bandai's English print has not been read. Listed one by one on purpose:
 * no pattern, no blanket skip. Remove a card from this list once its English print is read and
 * its override is set `verified: true`. Each has a row in docs/OPEN-QUESTIONS.md for the owner.
 */
export const UNVERIFIED_SCRIPTED: ReadonlySet<string> = new Set([
  'P-086', // Limitless only
  'P-114', // Limitless and the Japanese list
  'P-136', // Japanese list (Premium Card Collection -Live Action Edition Vol.2-)
  'P-138', // Japanese list (Live Action Vol.2)
  'P-139', // Japanese list (Live Action Vol.2)
  'P-140', // Japanese list (Live Action Vol.2)
  'P-142', // Japanese list (Live Action Vol.2); English rebuilt from garbled optcgapi text
  'P-147', // Japanese list (Live Action Vol.2, Baroque Works box)
  'P-148', // Japanese list (Live Action Vol.2, Baroque Works box)
]);
