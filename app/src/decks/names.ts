/**
 * How a deck is named (owner, 2026-12-04): the Leader, then what the list is built for
 * ("Rocks.D.Xebec · Standard", "Kaido · Tempo tech"). The tournament a list came from is its source
 * line, not its name. The build label of a meta list is computed from its cards (cards/src/builds.ts,
 * written into the meta file by meta:update); the training decks are named by hand.
 */
export interface NamedLeader {
  leaderId: string;
  name: string;
  colors: readonly string[];
}

/** "Luffy (Black)", "Enel (Purple)": two archetypes with one Leader name are told apart by colour. */
export function leaderNames(archetypes: readonly NamedLeader[]): Map<string, string> {
  const count = new Map<string, number>();
  for (const a of archetypes) count.set(a.name, (count.get(a.name) ?? 0) + 1);
  const out = new Map<string, string>();
  for (const a of archetypes)
    out.set(
      a.leaderId,
      (count.get(a.name) ?? 0) > 1
        ? `${a.name.replace(/^Monkey\.D\./, '')} (${a.colors.join('/')})`
        : a.name,
    );
  return out;
}

/** "Rocks.D.Xebec · Standard": the name of a deck everywhere a deck is chosen or shown. */
export const deckTitle = (d: { name: string; title?: string }): string => d.title ?? d.name;
