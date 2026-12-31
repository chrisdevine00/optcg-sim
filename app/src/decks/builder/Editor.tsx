/**
 * The deck builder (flows F17; owner, 2026-12-30). The cards on the left, the deck on the right; a phone
 * shows one at a time. A press on any card opens its details, where copies and the version are chosen;
 * a row of the deck has − and + as well. Every change is saved at once (DECISIONS 2026-11-23 "M6 deck
 * storage": no unsaved state, so no question on leaving).
 */
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { todayUtc, type Card } from '@optcg/cards';
import { ArtChoiceContext, artworkIn, CardFace, useDefaultArts } from '../../art/index.ts';
import { Icon } from '../../art/Icon.tsx';
import { Copies } from '../../cards/Copies.tsx';
import { Inspector } from '../../cards/Inspector.tsx';
import { previewLabel } from '../../cards/preview-label.ts';
import { shortName } from '../../play/faceoff/model.ts';
import { Link, navigate } from '../../router.tsx';
import { ExportDialog } from '../ExportDialog.tsx';
import { ImportDialog } from '../ImportDialog.tsx';
import { cycleArt, isGridKey, moveFocus } from '../keys.ts';
import {
  addCopy,
  changeLine,
  countOf,
  DECK_SIZE,
  deckCoverage,
  groupByCost,
  issuesOf,
  mostOf,
  removeCopy,
} from '../model.ts';
import { deleteDeck, saveDeck, saveError, type SavedDeck } from '../store.ts';
import { DeckMenu, type MenuItem } from './DeckMenu.tsx';
import { Filters } from './Filters.tsx';
import {
  changes,
  findCards,
  FORMATS,
  resultLine,
  START,
  whyNothing,
  type BuilderFilters,
} from './filters.ts';
import './builder.css';

const PAGE = 60;

/** The shortcut sheet (accessibility §3.15: single keys act only while the grid or the list has focus). */
const BUILDER_KEYS: [string, string][] = [
  ['/', 'Search the cards'],
  ['← → ↑ ↓', 'Move between cards or rows'],
  ['Home / End', 'First / last card or row'],
  ['Enter', 'Open the card’s details'],
  ['+', 'Add one copy'],
  ['Backspace or −', 'Remove one copy'],
  ['A', 'The next version of the card, if it has one'],
  ['Escape', 'Back to the search box'],
];

/** The card whose details are open: which list it was opened from, for Previous, Next and the focus after. */
interface Open {
  from: 'grid' | 'list' | 'leader';
  ids: string[];
  at: number;
}

export function Editor({ deck, cards }: { deck: SavedDeck; cards: Map<string, Card> }) {
  const lookup = useCallback((x: string) => cards.get(x), [cards]);
  /** The Leader is being changed: the deck keeps the one it has until another is chosen. */
  const [changing, setChanging] = useState(false);
  const kept = deck.leader ? cards.get(deck.leader) : undefined;
  const leader = changing ? undefined : kept;
  const [f, setF] = useState<BuilderFilters>(START);
  const [shown, setShown] = useState(PAGE);
  const [pane, setPane] = useState<'cards' | 'deck'>('cards');
  const [filters, setFilters] = useState(false);
  const [dialog, setDialog] = useState<'import' | 'export' | 'delete' | null>(null);
  const [draft, setDraft] = useState('');
  const [open, setOpen] = useState<Open | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [said, setSaid] = useState('');
  // Two lists of one Tab stop each; the arrow keys move inside them.
  const [gridIdx, setGridIdx] = useState(0);
  const [deckIdx, setDeckIdx] = useState(0);
  const search = useRef<HTMLInputElement>(null);
  const filterBtn = useRef<HTMLButtonElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const leaderBtn = useRef<HTMLButtonElement>(null);
  const check = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const deckRef = useRef<HTMLUListElement>(null);
  useDefaultArts();

  const update = (next: SavedDeck) => saveDeck(next);
  /** Focus after React has drawn again (the control that had it may be gone; review M6-2). */
  const focusSoon = (el: () => HTMLElement | null | undefined) =>
    requestAnimationFrame(() => el()?.focus());
  const change = (next: BuilderFilters) => {
    setF(next);
    setShown(PAGE);
    setGridIdx(0);
    gridRef.current?.parentElement?.scrollTo?.(0, 0);
  };

  const issues = useMemo(() => issuesOf(deck, lookup), [deck, lookup]);
  const errors = issues.filter((i) => i.severity === 'error');
  const flagged = new Set(errors.flatMap((i) => i.cards));
  const legal = !!deck.leader && errors.length === 0;
  const cov = useMemo(() => deckCoverage(deck.main, lookup), [deck.main, lookup]);
  const rows = useMemo(
    () => groupByCost(deck.main, lookup).flatMap((g) => g.rows),
    [deck.main, lookup],
  );
  // The letters of a search are drawn before its results, unless Down has asked for these at once.
  const [atOnce, setAtOnce] = useState<BuilderFilters | null>(null);
  const later = useDeferredValue(f);
  const asked = atOnce === f ? f : later;
  const results = useMemo(
    () => findCards(cards, asked, deck, leader),
    [cards, asked, leader, deck.format, deck.allowPreview], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const changed = changes(f, deck, !!leader);
  const nothing = results.length === 0 ? whyNothing(cards, asked, deck, leader) : null;
  const shownCards = results.slice(0, shown);
  const activeTile = Math.min(gridIdx, Math.max(0, shownCards.length - 1));
  const activeRow = Math.min(deckIdx, Math.max(0, rows.length - 1));

  const tiles = () => [...(gridRef.current?.querySelectorAll<HTMLElement>('[data-tile]') ?? [])];
  const rowBtns = () => [
    ...(deckRef.current?.querySelectorAll<HTMLElement>('[data-deckrow]') ?? []),
  ];
  const focusTile = (i: number) => {
    setGridIdx(i);
    tiles()[i]?.focus();
  };

  /**
   * Down from the search box: to the results of what it says now. They are drawn within the key press,
   * so that the next key, however soon, is the card's and not one more letter of the search.
   */
  const intoResults = () => {
    if (asked !== f) flushSync(() => setAtOnce(f));
    focusTile(activeTile);
  };

  const add = (id: string) => {
    const c = cards.get(id);
    if (!c) return;
    const most = mostOf(deck, id);
    if (countOf(deck.main, id) >= most)
      return setSaid(`${c.name}: ${most} copies is the most a deck can hold.`);
    const next = addCopy(deck, id);
    update(next);
    setSaid(changeLine('Added', c, id, next));
  };
  const remove = (id: string, row?: number) => {
    if (countOf(deck.main, id) === 0) return;
    const next = removeCopy(deck, id);
    update(next);
    setSaid(changeLine('Removed', cards.get(id), id, next));
    if (row === undefined || countOf(next.main, id) > 0) return;
    // The last copy's row is gone: the row now in its place, or the one before it, has the focus.
    const at = Math.max(0, Math.min(row, new Set(next.main).size - 1));
    setDeckIdx(at);
    focusSoon(() => rowBtns()[at] ?? check.current);
  };
  const cycle = (c: Card) => {
    const r = cycleArt(deck, c);
    if (!r) return setSaid(`${c.name} has one version.`);
    update(r.deck);
    setSaid(r.line);
  };
  const chooseLeader = (c: Card) => {
    update({ ...deck, leader: c.id });
    setChanging(false);
    setOpen(null);
    change(START);
    setSaid(`Leader: ${c.name}. The cards are in its colors now.`);
    focusSoon(() => search.current);
  };

  const card = open ? cards.get(open.ids[open.at]!) : undefined;
  const step = (d: number) => {
    const at = open ? open.at + d : -1;
    return open && open.ids[at] ? () => setOpen({ ...open, at }) : undefined;
  };
  const closeCard = () => {
    const { from, ids, at } = open!;
    setOpen(null);
    if (from === 'leader') return focusSoon(() => leaderBtn.current);
    if (from === 'list') {
      const row = rows.findIndex((r) => r.id === ids[at]);
      if (row >= 0) setDeckIdx(row);
      return focusSoon(() => rowBtns()[row] ?? check.current);
    }
    // (Next may have gone past the cards that are drawn.)
    if (at >= shown) setShown(Math.ceil((at + 1) / PAGE) * PAGE);
    setGridIdx(at);
    focusSoon(() => tiles()[at]);
  };

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (
        e.key === '/' &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName) &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault();
        setPane('cards');
        focusSoon(() => search.current);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /** + and −, on a card, a row or in the details. True when it was one of them. */
  const copyKeys = (e: KeyboardEvent, id: string, row?: number): boolean => {
    if (e.altKey || e.ctrlKey || e.metaKey) return false;
    if (e.key === '+' || e.key === '=') add(id);
    else if (e.key === '-' || e.key === '_' || (e.key === 'Backspace' && !open)) remove(id, row);
    else return false;
    e.preventDefault();
    return true;
  };
  const tileKeys = (e: KeyboardEvent, c: Card, i: number) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (isGridKey(e.key)) {
      e.preventDefault();
      const t = tiles();
      // The columns there are now: the tiles beside the first one.
      const top = t[0]?.getBoundingClientRect().top;
      const cols = t.filter((x) => x.getBoundingClientRect().top === top).length;
      focusTile(moveFocus(i, e.key, cols, shownCards.length));
    } else if (e.key === 'Escape') {
      e.preventDefault();
      search.current?.focus();
    } else if (leader && !copyKeys(e, c.id) && e.key.toLowerCase() === 'a') cycle(c);
  };
  const rowKeys = (e: KeyboardEvent, id: string, i: number) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const c = cards.get(id);
    if (['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const to = moveFocus(i, e.key, 1, rows.length);
      setDeckIdx(to);
      rowBtns()[to]?.focus();
    } else if (!copyKeys(e, id, i) && e.key.toLowerCase() === 'a' && c) cycle(c);
  };

  // ("Franky" is over it already: a copy of "Franky · Standard" keeps the rest.)
  const own = kept ? `${shortName(kept.name)} · ` : '';
  const named = own && deck.name.startsWith(own) ? deck.name.slice(own.length) : deck.name;
  const wants = DECK_SIZE - deck.main.length;
  // The number of cards has the line's own words; everything else that is wrong is under it.
  const others = issues.filter((i) => i.code !== 'size');
  const verdict = !deck.leader
    ? 'Choose a Leader first'
    : wants > 0
      ? `Add ${wants} more`
      : wants < 0
        ? `Take out ${-wants}`
        : legal
          ? `Legal in ${FORMATS[deck.format]}`
          : `Not legal in ${FORMATS[deck.format]}`;
  const playHref = (seat: 'p1' | 'p2') => `/play?${seat}=${encodeURIComponent(deck.id)}`;

  const items: MenuItem[] = [
    { label: 'Rename', run: () => setRenaming(true) },
    ...(kept
      ? [
          {
            label: 'Change Leader',
            run: () => {
              setChanging(true);
              setPane('cards');
              change(START);
              setSaid('Choose a new Leader.');
              focusSoon(() => search.current);
            },
          },
        ]
      : []),
    {
      label: `Change to ${FORMATS[deck.format === 'standard' ? 'extra' : 'standard']}`,
      run: () => {
        const format = deck.format === 'standard' ? 'extra' : 'standard';
        update({ ...deck, format });
        setSaid(`The format is ${FORMATS[format]} now.`);
      },
    },
    {
      label: 'Allow preview cards',
      on: deck.allowPreview === true,
      run: () => update({ ...deck, allowPreview: deck.allowPreview ? undefined : true }),
    },
    { label: 'Import a list', run: () => setDialog('import') },
    { label: 'Export', off: !deck.leader, run: () => setDialog('export') },
    { label: 'Play against it', off: !legal, run: () => navigate(playHref('p2')) },
    { label: 'Delete deck', danger: true, run: () => setDialog('delete') },
  ];
  const closeDialog = () => {
    setDialog(null);
    focusSoon(() => menuBtn.current);
  };
  const error = saveError();

  return (
    <ArtChoiceContext.Provider value={deck.art}>
      <main className="builder" id="main" data-pane={pane}>
        <header className="b-head">
          <Link to="/decks" className="cd-btn" aria-label="All decks" title="All decks">
            <Icon name="back" size={26} />
          </Link>
          {kept && (
            <button
              ref={leaderBtn}
              type="button"
              className="b-leader"
              onClick={() => setOpen({ from: 'leader', ids: [kept.id], at: 0 })}
            >
              <span className="sr-only">Leader: {kept.name}. Read this card.</span>
              <span aria-hidden="true">
                <CardFace card={kept} artwork={artworkIn(kept, deck.art)} tile />
              </span>
            </button>
          )}
          <div className="b-title">
            <h1>{kept ? shortName(kept.name) : 'New deck'}</h1>
            {renaming ? (
              <input
                id="deck-name"
                className="input"
                aria-label="Deck name"
                autoFocus
                value={deck.name}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => update({ ...deck, name: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === 'Escape') {
                    setRenaming(false);
                    focusSoon(() => menuBtn.current);
                  }
                }}
                onBlur={() => setRenaming(false)}
              />
            ) : (
              <p>
                <span data-testid="deck-name">{named}</span>
                <span className="b-format"> · {FORMATS[deck.format]}</span>
              </p>
            )}
          </div>
          <DeckMenu items={items} button={menuBtn} />
          <Link
            to={playHref('p1')}
            className={`btn primary${legal ? '' : ' disabled'}`}
            aria-disabled={legal ? undefined : true}
            aria-describedby={legal ? undefined : 'deck-check'}
            onClick={(e) => {
              if (legal) return;
              e.preventDefault();
              setPane('deck');
              focusSoon(() => check.current);
            }}
          >
            Play
          </Link>
        </header>
        {error && (
          <p className="notice warning-notice b-error" role="alert">
            {error}
          </p>
        )}
        <div className="b-tabs" role="group" aria-label="Show">
          <button
            type="button"
            aria-pressed={pane === 'cards'}
            onClick={() => {
              setPane('cards');
              window.scrollTo(0, 0);
            }}
          >
            Add cards
          </button>
          <button
            type="button"
            aria-pressed={pane === 'deck'}
            onClick={() => {
              setPane('deck');
              window.scrollTo(0, 0);
            }}
          >
            Deck: {deck.main.length}
          </button>
        </div>

        <section className="b-cards" aria-label="Cards">
          <div className="b-find">
            <label className="b-search">
              <span className="sr-only">Search cards</span>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="5.75" />
                <path d="M13 13l5 5" />
              </svg>
              <input
                id="deck-search"
                ref={search}
                className="input"
                type="search"
                placeholder={leader ? 'Find a card' : 'Find a Leader'}
                autoComplete="off"
                value={f.query}
                onChange={(e) => change({ ...f, query: e.target.value })}
                onKeyDown={(e) => {
                  // Down goes from the search box straight to the results.
                  if (e.key !== 'ArrowDown') return;
                  e.preventDefault();
                  intoResults();
                }}
              />
            </label>
            <button
              ref={filterBtn}
              type="button"
              className="btn"
              aria-haspopup="dialog"
              aria-expanded={filters}
              onClick={() => setFilters(true)}
            >
              Filters{changed.length > 0 && `, ${changed.length}`}
            </button>
          </div>
          {!leader && (
            <p className="b-choose">
              <b>Choose a Leader.</b> It decides which colors the deck can hold.{' '}
              {changing && (
                <button
                  type="button"
                  className="filters-clear"
                  onClick={() => {
                    setChanging(false);
                    change(START);
                    focusSoon(() => menuBtn.current);
                  }}
                >
                  Keep {kept!.name}
                </button>
              )}
            </p>
          )}
          {changed.length > 0 && (
            <ul className="b-chips" aria-label="Filters in use">
              {changed.map((c) => (
                <li key={c.label}>
                  <button
                    type="button"
                    aria-label={`Take off: ${c.label}`}
                    onClick={() => {
                      change(c.off);
                      focusSoon(() => filterBtn.current);
                    }}
                  >
                    {c.label}
                    <Icon name="close" size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p
            className={!nothing && (changed.length > 0 || f.query) ? 'b-count' : 'sr-only'}
            role="status"
            data-testid="b-count"
          >
            {resultLine(results.length, f, deck, leader)}
          </p>
          <div className="b-scroll">
            <Skip to={() => rowBtns()[activeRow] ?? check.current} pane="deck" onPane={setPane}>
              Skip to the deck
            </Skip>
            <p id="grid-keys" className="sr-only">
              Arrow keys move between cards. Enter opens a card, plus adds a copy, minus removes
              one, Escape returns to search.
            </p>
            {nothing ? (
              <div className="b-none">
                <h2>{nothing.title}</h2>
                <p>{nothing.why}</p>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    change(nothing.next);
                    focusSoon(() => tiles()[0] ?? search.current);
                  }}
                >
                  {nothing.label}
                </button>
              </div>
            ) : (
              <ul
                ref={gridRef}
                className="b-grid"
                aria-label={leader ? 'Cards' : 'Leaders'}
                aria-describedby="grid-keys"
              >
                {shownCards.map((c, i) => {
                  const n = countOf(deck.main, c.id);
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        className={`b-card${flagged.has(c.id) ? ' bad' : ''}`}
                        data-tile={i}
                        data-card={c.id}
                        aria-haspopup="dialog"
                        // One Tab stop: the active card is in the order, the rest are reached by arrows.
                        tabIndex={i === activeTile ? 0 : -1}
                        onFocus={() => setGridIdx(i)}
                        onKeyDown={(e) => tileKeys(e, c, i)}
                        onClick={() =>
                          setOpen({ from: 'grid', ids: results.map((r) => r.id), at: i })
                        }
                      >
                        <span className="sr-only">
                          {c.name} {c.id}
                          {leader ? (n ? `, ${n} in the deck` : '') : ', Leader'}
                        </span>
                        <span aria-hidden="true">
                          <CardFace card={c} artwork={artworkIn(c, deck.art)} tile plates="text" />
                          {previewLabel(c, todayUtc()) && <i className="b-soon">Preview</i>}
                          {leader && n > 0 && <b className="b-n">{n}</b>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            {results.length > shown && (
              <button
                type="button"
                className="btn b-more"
                onClick={() => setShown((s) => s + PAGE)}
              >
                Show {Math.min(PAGE, results.length - shown)} more
              </button>
            )}
          </div>
        </section>

        <section className="b-deck" aria-label="Deck">
          <div className="b-check" id="deck-check" ref={check} tabIndex={-1} data-ok={legal}>
            <p role="status">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path
                  d={legal ? 'M2.5 10.5l5 5 10-11' : 'M10 2.5l8.5 15h-17zM10 8v4.5M10 14.6v.4'}
                />
              </svg>
              <b>
                {deck.main.length} of {DECK_SIZE}
              </b>{' '}
              <span>{verdict}</span>
            </p>
            {others.length > 0 && (
              <ul>
                {others.map((i) => (
                  <li key={i.message} className={i.severity === 'error' ? 'danger' : undefined}>
                    {i.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="b-scroll">
            <Skip to={() => tiles()[activeTile] ?? search.current} pane="cards" onPane={setPane}>
              Skip to the cards
            </Skip>
            <p id="deck-keys" className="sr-only">
              Arrow keys move between rows. Enter opens a card, plus adds a copy, minus removes one.
            </p>
            {rows.length === 0 && deck.leader && (
              <p className="b-empty">Press a card to read it and add copies.</p>
            )}
            <ul
              ref={deckRef}
              className="b-rows"
              aria-label="Deck list"
              aria-describedby="deck-keys"
            >
              {rows.map((r, i) => {
                const name = r.card?.name ?? `Unknown card ${r.id}`;
                return (
                  <li key={r.id} className={flagged.has(r.id) ? 'bad' : undefined}>
                    <button
                      type="button"
                      className="b-row"
                      data-deckrow={i}
                      data-card={r.id}
                      aria-haspopup="dialog"
                      disabled={!r.card}
                      tabIndex={i === activeRow ? 0 : -1}
                      onFocus={() => setDeckIdx(i)}
                      onKeyDown={(e) => rowKeys(e, r.id, i)}
                      onClick={() => setOpen({ from: 'list', ids: rows.map((x) => x.id), at: i })}
                    >
                      <b className="b-cost">
                        <span className="sr-only">Cost </span>
                        {r.card?.cost ?? ''}
                      </b>
                      <span className="b-thumb" aria-hidden="true">
                        {r.card && (
                          <CardFace
                            card={r.card}
                            artwork={artworkIn(r.card, deck.art)}
                            tile
                            plates={false}
                          />
                        )}
                      </span>
                      <span className="b-name">{name}</span>
                      <span className="sr-only">
                        , {r.count} {r.count === 1 ? 'copy' : 'copies'}
                      </span>
                    </button>
                    <Copies
                      name={name}
                      n={r.count}
                      most={mostOf(deck, r.id)}
                      stop={false}
                      onAdd={r.card && (() => add(r.id))}
                      onRemove={() => remove(r.id, i)}
                    />
                  </li>
                );
              })}
            </ul>
            {cov.statsOnly.length > 0 && (
              <details className="b-stats-only">
                <summary>
                  {cov.statsOnly.reduce((n, s) => n + s.count, 0)} cards play for their numbers only
                </summary>
                <p>
                  {cov.statsOnly.map((s) => s.name).join(', ')}. The game does not play their
                  effects yet; printed keywords such as Blocker work.
                </p>
              </details>
            )}
            <details className="b-keys">
              <summary>Keyboard shortcuts</summary>
              <table className="tbl keys-table">
                <tbody>
                  {BUILDER_KEYS.map(([k, d]) => (
                    <tr key={k}>
                      <th scope="row">
                        <kbd>{k}</kbd>
                      </th>
                      <td>{d}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </div>
        </section>

        <p className="sr-only" role="status" aria-live="polite">
          {said}
        </p>
        {filters && (
          <Filters
            f={f}
            deck={deck}
            leader={leader}
            found={results.length}
            under={filterBtn}
            onChange={change}
            onClose={() => {
              setFilters(false);
              filterBtn.current?.focus();
            }}
          />
        )}
        {open && card && (
          <Inspector
            card={card}
            acts={open.from !== 'leader'}
            slot={
              open.from === 'leader' ? undefined : leader ? (
                <>
                  <Copies
                    name={card.name}
                    n={countOf(deck.main, card.id)}
                    most={mostOf(deck, card.id)}
                    onAdd={() => add(card.id)}
                    onRemove={() => remove(card.id)}
                  />
                  <p>
                    Deck: <b>{deck.main.length}</b> of {DECK_SIZE}
                  </p>
                </>
              ) : (
                <button type="button" className="btn primary" onClick={() => chooseLeader(card)}>
                  Choose this Leader
                </button>
              )
            }
            deckArt={{
              chosen: deck.art[card.id],
              onChoose: (id) => {
                update({ ...deck, art: { ...deck.art, [card.id]: id } });
                setSaid(`${card.name}: this deck uses that version now.`);
              },
            }}
            position={{ index: open.at, total: open.ids.length }}
            onPrev={step(-1)}
            onNext={step(1)}
            onKeyDown={(e) => {
              if (leader && open.from !== 'leader') copyKeys(e, card.id);
            }}
            onClose={closeCard}
          />
        )}
        {dialog === 'import' && (
          <ImportDialog
            cards={cards}
            leader={deck.leader}
            format={deck.format}
            draft={draft}
            onDraft={setDraft}
            onClose={closeDialog}
            onImport={(d) => {
              update({ ...deck, leader: d.leader, main: d.main });
              setChanging(false);
              closeDialog();
              setDraft('');
              setSaid(`Imported ${d.main.length} cards.`);
            }}
          />
        )}
        {dialog === 'export' && deck.leader && (
          <ExportDialog
            name={deck.name}
            deck={{ leader: deck.leader, main: deck.main }}
            cards={cards}
            onClose={closeDialog}
          />
        )}
        {dialog === 'delete' && (
          <DeleteDialog
            name={deck.name}
            onKeep={closeDialog}
            onDelete={() => {
              deleteDeck(deck.id);
              navigate('/decks');
            }}
          />
        )}
      </main>
    </ArtChoiceContext.Provider>
  );
}

/** Past a long list by keyboard (reviews M6-3, N-2); on a phone it shows the other pane first. */
function Skip({
  to,
  pane,
  onPane,
  children,
}: {
  to: () => HTMLElement | null | undefined;
  pane: 'cards' | 'deck';
  onPane: (p: 'cards' | 'deck') => void;
  children: ReactNode;
}) {
  return (
    <a
      className="skip-link"
      href="#main"
      onClick={(e) => {
        e.preventDefault();
        onPane(pane);
        requestAnimationFrame(() => to()?.focus());
      }}
    >
      {children}
    </a>
  );
}

function DeleteDialog({
  name,
  onKeep,
  onDelete,
}: {
  name: string;
  onKeep: () => void;
  onDelete: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const keep = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!ref.current!.open) ref.current!.showModal();
    keep.current?.focus();
  }, []);
  return (
    <dialog ref={ref} className="b-delete" aria-labelledby="delete-title" onClose={onKeep}>
      <h2 id="delete-title">Delete “{name}”?</h2>
      <p>This cannot be undone.</p>
      <div>
        <button ref={keep} type="button" className="btn" onClick={() => ref.current!.close()}>
          Keep it
        </button>
        <button type="button" className="btn danger-btn" onClick={onDelete}>
          Delete deck
        </button>
      </div>
    </dialog>
  );
}
