/**
 * Every deck the app holds, in one list with a filter (owner's slice 11). Decks shows it as its
 * page; setup opens it in "Find a deck" (follow-up slice E, owner 2026-12-14: "the same filterable
 * list"). A row is the Leader, its playstyle tags, what the list is built for, one action and a
 * details control; the card rundown, the source and the preview are in the details. What the
 * action is belongs to the page: Edit, Train and Copy to edit on Decks, "Use this deck" in setup.
 */
import { useState, type ReactNode } from 'react';
import type { Card, Color } from '@optcg/cards';
import { CardFace } from '../art/index.ts';
import {
  DECKS,
  deckById,
  savedOptions,
  TUTORIAL_DECKS,
  type DeckOption,
} from '../play/setup/decks.ts';
import { DeckArt } from './DeckArt.tsx';
import { DeckTags } from './DeckTags.tsx';
import { blocking, issuesOf } from './model.ts';
import { deckTitle } from './names.ts';
import { inStandard, standardWords } from './legality.ts';
import { PreviewButton } from './PreviewButton.tsx';
import { missingStarters, useStartersState, type StarterOption } from './starter.ts';
import type { SavedDeck } from './store.ts';
import { TRAINING_DECKS } from './training.ts';
import './deck-finder.css';

export type FinderGroup = 'yours' | 'training' | 'tutorial' | 'starter' | 'meta';

export interface FinderRow {
  id: string;
  group: FinderGroup;
  /** The row's name: a saved deck's own name, else its Leader. */
  name: string;
  /** Under the name: the Leader of a saved deck, the card number otherwise. */
  sub: string;
  leader: string | null;
  /** The list, for the playstyle tags. */
  main: readonly string[];
  builtFor?: string;
  /** `ok` is absent for a plain fact, neither good nor a problem. */
  status?: { text: string; ok?: boolean };
  /** The Leader's colors, in words with a dot each. */
  colors?: readonly Color[];
  /** What the filter reads. */
  text: string;
  /** The deck as setup and the preview know it (absent for a saved deck with no Leader yet). */
  option?: DeckOption | undefined;
  /** Facts for the details: the card count and the source. */
  facts: ReactNode;
}

const TITLES: Record<FinderGroup, string> = {
  yours: 'Your decks',
  training: 'Training decks',
  tutorial: 'Tutorial decks',
  starter: 'Starter decks',
  meta: 'Tournament decks',
};

/** The rows, from the saved decks and the shipped lists. Setup adds the tutorial decks; the page that shows the list fetches the starter decks (`useStarters`). */
export function finderRows(
  decks: readonly SavedDeck[],
  cards: ReadonlyMap<string, Card> | null,
  opts: { tutorial?: boolean; starters?: readonly StarterOption[] } = {},
): FinderRow[] {
  const saved = savedOptions();
  return [
    ...[...decks]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((d): FinderRow => {
        const errs = cards ? blocking(issuesOf(d, (id) => cards.get(id))) : [];
        const leader = d.leader ? cards?.get(d.leader) : undefined;
        const format = d.format === 'standard' ? 'Standard' : 'Extra Regulation';
        return {
          id: d.id,
          group: 'yours',
          name: d.name,
          sub: leader ? `${leader.name} ${leader.id}` : 'No Leader yet',
          leader: d.leader,
          main: d.main,
          ...(cards
            ? {
                status: !d.leader
                  ? { text: 'Choose a Leader', ok: false }
                  : errs.length
                    ? { text: `${errs.length} problem${errs.length === 1 ? '' : 's'}`, ok: false }
                    : { text: '✓ Ready to play', ok: true },
              }
            : {}),
          text: `${d.name} ${leader?.name ?? ''} ${d.leader ?? ''}`,
          option: saved.find((o) => o.id === d.id),
          facts: (
            <p>
              {d.main.length} cards · {format}
            </p>
          ),
        };
      }),
    ...TRAINING_DECKS.map((d): FinderRow => {
      const [leaderName, ...build] = d.name.split(' · ');
      return {
        id: d.id,
        group: 'training',
        name: leaderName!,
        sub: d.leader,
        leader: d.leader,
        main: deckById(d.id)?.spec.main ?? [],
        builtFor: build.join(' · ') || 'Standard',
        text: `${d.name} ${d.leader} ${d.note}`,
        option: deckById(d.id),
        facts: <p>{d.note}</p>,
      };
    }),
    ...(opts.tutorial
      ? TUTORIAL_DECKS.map((d): FinderRow => ({
          id: d.id,
          group: 'tutorial',
          name: d.name,
          sub: d.leader,
          leader: d.leader,
          main: d.spec.main,
          builtFor: 'The tutorial',
          text: `${d.name} ${d.leader} tutorial`,
          option: d,
          facts: (
            <p>
              {d.spec.main.length} cards · made for the tutorial: the deck as sold is under Starter
              decks
            </p>
          ),
        }))
      : []),
    ...(opts.starters ?? []).map((d): FinderRow => ({
      id: d.id,
      group: 'starter',
      name: deckTitle(d),
      sub: `${d.leaderName} ${d.leader}`,
      leader: d.leader,
      main: d.spec.main,
      colors: d.colors,
      ...(cards
        ? {
            status: inStandard(d, cards)
              ? { text: '✓ Standard-legal', ok: true }
              : { text: 'Not Standard-legal' },
          }
        : {}),
      // "ST-15", "ST15" and "15" all find it.
      text: `${d.set} ${d.set.replace('-', '')} ${d.product} ${d.leaderName} ${d.leader} ${d.colors.join(' ')} starter`,
      option: d,
      facts: (
        <>
          <p>
            {d.spec.main.length} cards ·{' '}
            <a href={d.url} target="_blank" rel="noreferrer">
              {d.source}
            </a>
          </p>
          {cards && <p>{standardWords(d, cards)}</p>}
        </>
      ),
    })),
    ...DECKS.map((d): FinderRow => ({
      id: d.id,
      group: 'meta',
      name: d.name,
      sub: d.leader,
      leader: d.leader,
      main: d.spec.main,
      builtFor: d.build ?? 'Standard',
      colors: d.colors,
      text: `${deckTitle(d)} ${d.leader} ${d.colors.join(' ')} ${d.source}`,
      option: d,
      facts: (
        <p>
          {d.spec.main.length} cards ·{' '}
          <a href={d.url} target="_blank" rel="noreferrer">
            {d.source}
          </a>
        </p>
      ),
    })),
  ];
}

export function DeckFinder({
  rows,
  cards,
  action,
  head,
  current,
  idPrefix = 'decks',
  emptyYours = true,
}: {
  rows: FinderRow[];
  cards: ReadonlyMap<string, Card> | null;
  /** The row's one action. */
  action: (row: FinderRow) => ReactNode;
  /** More controls beside the filter (Decks: "New deck"). */
  head?: ReactNode;
  /** The deck chosen now, marked in the list. */
  current?: string;
  /** Keeps ids apart when two finders could be on one page. */
  idPrefix?: string;
  /** "Your decks" says when it is empty (Decks), or is left out (setup). */
  emptyYours?: boolean;
}) {
  const [find, setFind] = useState('');
  /** The one group on show, or all of them. */
  const [only, setOnly] = useState<FinderGroup | null>(null);
  const failed = useStartersState() === 'failed';
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const words = find.toLowerCase().split(/\s+/).filter(Boolean);
  const found = rows.filter((r) => {
    const t = r.text.toLowerCase();
    return words.every((w) => t.includes(w));
  });
  const shown = only ? found.filter((r) => r.group === only) : found;
  // A starter deck we do not have is named, so nobody searches for it in vain.
  const absent =
    rows.some((r) => r.group === 'starter') && (!only || only === 'starter')
      ? missingStarters().filter((m) => {
          const t = `${m.set} ${m.set.replace('-', '')} ${m.product}`.toLowerCase();
          return words.every((w) => t.includes(w));
        })
      : [];
  const absentNote = absent.length > 0 && (
    <p className="muted small" data-testid="starters-missing">
      Not here yet: {absent.map((m) => `${m.set}, ${m.product}`).join('; ')}. We could not confirm
      how many of each card it holds.
    </p>
  );
  const toggle = (id: string) =>
    setOpen((old) => {
      const next = new Set(old);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const groups = (Object.keys(TITLES) as FinderGroup[]).filter((g) =>
    rows.some((r) => r.group === g),
  );

  return (
    <>
      <div className="deck-start">
        <label className="field deck-find">
          <span>Find a deck</span>
          <input
            type="search"
            className="input"
            name={`${idPrefix}-find`}
            value={find}
            placeholder="Leader, color, ST number or event"
            onChange={(e) => setFind(e.target.value)}
          />
        </label>
        {head}
        <p className="subtle deck-count" role="status" data-testid="deck-count">
          {shown.length === rows.length
            ? `${rows.length} ${rows.length === 1 ? 'deck' : 'decks'}`
            : `${shown.length} of ${rows.length} decks`}
        </p>
      </div>
      {groups.length > 1 && (
        <div className="deck-groups" role="group" aria-label="Kind of deck">
          {([null, ...groups] as const).map((g) => (
            <button
              key={g ?? 'all'}
              type="button"
              className="opt"
              aria-pressed={only === g}
              onClick={() => setOnly(g)}
            >
              {g ? TITLES[g] : 'All decks'}{' '}
              <span className="num">
                {g ? found.filter((r) => r.group === g).length : found.length}
              </span>
            </button>
          ))}
        </div>
      )}
      {failed && (
        <p className="muted" role="status">
          The starter decks didn’t load. Check your connection, then reload the page.
        </p>
      )}
      {(emptyYours ? (['yours', ...groups.filter((g) => g !== 'yours')] as FinderGroup[]) : groups)
        .filter((g, i, all) => all.indexOf(g) === i && (!only || g === only))
        .map((g) => {
          const list = shown.filter((r) => r.group === g);
          // An empty group is left out while filtering; "Your decks" always says when it is empty.
          if (list.length === 0 && (find || g !== 'yours' || !emptyYours)) return null;
          return (
            <section key={g} aria-labelledby={`${idPrefix}-${g}`} className="deck-finder">
              <h2 className="deck-h2" id={`${idPrefix}-${g}`}>
                {TITLES[g]} <span className="subtle num">{list.length}</span>
              </h2>
              {g === 'yours' && list.length === 0 ? (
                <p className="muted">No saved decks yet.</p>
              ) : (
                <ul className="deck-rows">
                  {list.map((r) => {
                    const leader = r.leader ? cards?.get(r.leader) : undefined;
                    const isOpen = open.has(r.id);
                    return (
                      <li
                        key={r.id}
                        className={`deck-row2${g === 'yours' ? ' deck-card' : ''}`}
                        data-deck={r.id}
                        aria-current={current === r.id ? 'true' : undefined}
                      >
                        <span className="deck-thumb" aria-hidden="true">
                          {leader && (
                            <DeckArt id={r.id}>
                              <CardFace card={leader} plates={false} />
                            </DeckArt>
                          )}
                        </span>
                        <span className="deck-row2-name">
                          <b>{r.name}</b>
                          <span className="subtle small num">{r.sub}</span>
                          {r.colors && r.colors.length > 0 && (
                            <span className="deck-colors small">
                              {r.colors.map((c) => (
                                <span key={c} className={`deck-color opt-${c.toLowerCase()}`}>
                                  {c}
                                </span>
                              ))}
                            </span>
                          )}
                          {cards && r.main.length > 0 && (
                            <DeckTags main={r.main} lookup={(id) => cards.get(id)} deckId={r.id} />
                          )}
                        </span>
                        {r.builtFor && (
                          <span className="deck-built">
                            <span className="deck-built-k">Built for</span> {r.builtFor}
                          </span>
                        )}
                        {r.status && (
                          <span
                            className={`deck-status small ${
                              r.status.ok === undefined
                                ? 'plain'
                                : r.status.ok
                                  ? 'ok-text'
                                  : 'danger'
                            }`}
                          >
                            {r.status.text}
                          </span>
                        )}
                        <span className="deck-row2-ctl">
                          {action(r)}
                          <button
                            type="button"
                            className="iconbtn deck-more"
                            aria-expanded={isOpen}
                            aria-controls={`${idPrefix}-d-${r.id}`}
                            aria-label={`Details: ${r.builtFor ? `${r.name} · ${r.builtFor}` : r.name}`}
                            onClick={() => toggle(r.id)}
                          >
                            <span aria-hidden="true">i</span>
                          </button>
                        </span>
                        {isOpen && (
                          <div className="deck-row2-more" id={`${idPrefix}-d-${r.id}`}>
                            {r.facts}
                            <PreviewButton deck={r.option} />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              {g === 'starter' && absentNote}
            </section>
          );
        })}
      {!shown.some((r) => r.group === 'starter') && absentNote}
      {shown.length === 0 && (
        <p className="muted">
          No deck matches “{find}”{only ? ` in ${TITLES[only]}` : ''}.
        </p>
      )}
    </>
  );
}
