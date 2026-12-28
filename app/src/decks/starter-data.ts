/**
 * The starter decks as playable options, from docs/research/starter-decks.json (every count has a
 * source there; a deck whose list is not confirmed is not in it). Newest first. A deck sold with
 * several Leaders (ST-10, ST-13) is one option per Leader. Fetched by starter.ts.
 */
import type { Color } from '@optcg/cards';
import file from '../../../docs/research/starter-decks.json';
import { STARTER, type MissingStarter, type StarterOption } from './starter.ts';

interface StarterProduct {
  set: string;
  product: string;
  leaders: { id: string; name: string; colors: Color[] }[];
  main: Record<string, number>;
  sources: string[];
}

export const MISSING_STARTERS = (file as unknown as { missing: MissingStarter[] }).missing;

/** "Starter Deck 15: RED Edward.Newgate" is "RED Edward.Newgate" beside its number. */
const shortName = (product: string) => product.replace(/^(Starter|Ultra) Deck[^:]*: /, '');

export const STARTER_DECKS: StarterOption[] = (file as unknown as { decks: StarterProduct[] }).decks
  .flatMap((d) => {
    const several = d.leaders.length > 1;
    const main = Object.entries(d.main).flatMap(([id, n]) => Array.from({ length: n }, () => id));
    const slug = `${STARTER}:${d.set.toLowerCase().replace('-', '')}`;
    return d.leaders.map((l): StarterOption => ({
      id: several ? `${slug}-${l.id}` : slug,
      archetype: STARTER,
      leader: l.id,
      leaderName: l.name,
      set: d.set,
      product: d.product,
      name: `${d.set} · ${shortName(d.product)}`,
      title: `${d.set} · ${shortName(d.product)}${several ? ` · ${l.name}` : ''}`,
      about: several
        ? `The official deck as sold, led by ${l.name}. The product holds ${d.leaders.length} Leaders for the same 50 cards.`
        : 'The official deck as sold: its Leader and 50 cards.',
      colors: l.colors,
      source: `${d.product} · card list`,
      url: d.sources[0]!,
      spec: { leader: l.id, main },
    }));
  })
  .sort((a, b) => b.set.localeCompare(a.set));
