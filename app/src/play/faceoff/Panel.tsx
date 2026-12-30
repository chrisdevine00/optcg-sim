/** The face-off's lists: your deck, the opponent (or the second player's deck), and the game options. */
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { ArtChoiceContext, CardFace } from '../../art/index.ts';
import { theirArt, useTheirArts } from '../../decks/theirArt.ts';
import { getFavorites } from '../../decks/favorites.ts';
import { useStarters, useStartersState } from '../../decks/starter.ts';
import { savedDeck, savedDecks, subscribeDecks } from '../../decks/store.ts';
import { Link } from '../../router.tsx';
import type { GameSummary } from '../../store/types.ts';
import { recordWords, type Tier } from '../../train/model.ts';
import { checkSetupDeck } from '../setup/check.ts';
import { LEVELS, type SetupChoice } from '../setup/choice.ts';
import { deckFormat, loadCardsReport, savedOptions, type CardsLoad } from '../setup/decks.ts';
import {
  archetypeKey,
  deckRows,
  deckWords,
  matches,
  opponentRows,
  recordsAgainst,
  recordsWith,
  starterRows,
  type Row,
} from './model.ts';

export interface Options {
  first: SetupChoice['first'];
  autoSkip: boolean;
  alwaysSkip: boolean;
  /** Digits, or nothing. */
  seed: string;
}

export function DeckPanel({
  seat,
  current,
  onPick,
  games,
  hot,
  tier,
  onTier,
  names,
  onNames,
  onAi,
  onOptions,
}: {
  seat: 'mine' | 'theirs';
  current: string;
  onPick: (id: string) => void;
  games: GameSummary[] | null;
  hot: boolean;
  tier: Tier;
  onTier: (t: Tier) => void;
  names: [string, string];
  onNames: (n: [string, string]) => void;
  /** Back to a game against the AI. */
  onAi: () => void;
  onOptions: () => void;
}) {
  const saved = useSyncExternalStore(subscribeDecks, savedDecks, savedDecks);
  // The favorites as they were when the list opened: nothing here changes them.
  const [favorites] = useState(getFavorites);
  const starters = useStarters();
  const noStarters = useStartersState() === 'failed';
  const groups = useMemo((): { title?: string; rows: Row[] }[] => {
    void saved;
    const own = savedOptions();
    const official = (rows: Row[]) => (rows.length ? [{ title: 'Starter decks', rows }] : []);
    if (seat === 'theirs') return [{ rows: opponentRows(own) }, ...official(starterRows(starters))];
    const { favorites: fav, rest, starters: more } = deckRows(favorites, own, starters);
    return fav.length
      ? [{ title: 'Favorites', rows: fav }, { title: 'Every deck', rows: rest }, ...official(more)]
      : [{ rows: rest }, ...official(more)];
  }, [seat, saved, favorites, starters]);
  useTheirArts();
  const recs = useMemo(
    () => (games ? (seat === 'mine' ? recordsWith(games) : recordsAgainst(games)) : null),
    [games, seat],
  );
  const recordOf = (id: string): string => {
    if (!recs || hot) return '';
    const key = seat === 'mine' ? id : archetypeKey(id);
    return key ? recordWords(recs.get(key)) : '';
  };

  const load = useRowCards(groups);
  const [find, setFind] = useState('');
  const shown = groups.map((g) => ({ ...g, rows: g.rows.filter((r) => matches(r, find)) }));
  const count = shown.reduce((n, g) => n + g.rows.length, 0);

  // The list opens at the deck that is chosen.
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = list.current!;
    const row = box.querySelector<HTMLElement>('input:checked')?.closest<HTMLElement>('.fo-row');
    if (row && row.offsetTop + row.offsetHeight > box.clientHeight)
      box.scrollTop = row.offsetTop - (box.clientHeight - row.offsetHeight) / 2;
  }, []);

  const title = seat === 'mine' ? 'Your deck' : hot ? 'Two players' : 'Against';
  return (
    <section className="fo-panel" aria-labelledby="fo-panel-h" data-testid="panel">
      <div className="fo-panel-head">
        <h2 id="fo-panel-h" tabIndex={-1}>
          {title}
        </h2>
        {seat === 'theirs' && hot && (
          <div className="fo-names">
            {([0, 1] as const).map((k) => (
              <input
                key={k}
                className="input"
                aria-label={`Player ${k + 1} name`}
                value={names[k]}
                maxLength={20}
                onChange={(e) =>
                  onNames(k ? [names[0], e.target.value] : [e.target.value, names[1]])
                }
              />
            ))}
          </div>
        )}
        {seat === 'theirs' && !hot && (
          <div className="fo-level">
            <Segments
              label="Level"
              value={tier}
              onChange={onTier}
              items={LEVELS.map((l) => ({ v: l.v, label: l.label }))}
            />
            <p className="fo-small" role="status">
              {LEVELS.find((l) => l.v === tier)!.short}
            </p>
          </div>
        )}
        <input
          type="search"
          className="input fo-find"
          aria-label="Find a deck"
          placeholder="Leader, build or ST number"
          value={find}
          onChange={(e) => setFind(e.target.value)}
        />
      </div>
      <div className="fo-list" ref={list} role="radiogroup" aria-labelledby="fo-panel-h">
        {shown.map((g, i) =>
          g.rows.length === 0 ? null : (
            <div key={g.title ?? i} className="fo-group">
              {g.title && <p className="fo-small">{g.title}</p>}
              <div className="fo-rows">
                {g.rows.map((r) => (
                  <DeckRow
                    key={r.id}
                    row={r}
                    group={seat}
                    checked={r.id === current}
                    onPick={onPick}
                    load={load}
                    record={recordOf(r.id)}
                  />
                ))}
              </div>
            </div>
          ),
        )}
        {noStarters && (
          <p className="fo-small" role="status">
            The starter decks didn’t load. Check your connection, then reload the page.
          </p>
        )}
        {count === 0 && <p className="fo-small">No deck matches “{find}”.</p>}
      </div>
      <p className="sr-only" role="status">
        {find ? `${count} ${count === 1 ? 'deck' : 'decks'}` : ''}
      </p>
      <p className="fo-panel-foot">
        {seat === 'mine' ? (
          <Link to="/decks">Build a deck</Link>
        ) : (
          <>
            {hot && (
              <button type="button" className="linklike" onClick={onAi}>
                Play the AI
              </button>
            )}
            <button type="button" className="linklike" onClick={onOptions}>
              Game options
            </button>
          </>
        )}
      </p>
    </section>
  );
}

/** Every row's Leader, and the whole of a saved deck, which may have problems to count. */
function useRowCards(groups: { rows: Row[] }[]): CardsLoad | null {
  const [load, setLoad] = useState<CardsLoad | null>(null);
  useEffect(() => {
    let alive = true;
    const ids = groups.flatMap((g) =>
      g.rows.flatMap((r) =>
        r.id.startsWith('saved:') ? [r.deck.leader, ...r.deck.spec.main] : [r.deck.leader],
      ),
    );
    loadCardsReport(ids).then(
      (r) => alive && setLoad(r),
      () => undefined, // names without pictures, then
    );
    return () => {
      alive = false;
    };
  }, [groups]);
  return load;
}

function DeckRow({
  row,
  group,
  checked,
  onPick,
  load,
  record,
}: {
  row: Row;
  group: string;
  checked: boolean;
  onPick: (id: string) => void;
  load: CardsLoad | null;
  record: string;
}) {
  const { deck } = row;
  const leader = load?.cards.get(deck.leader);
  const art = group === 'theirs' ? theirArt(row.id, deck.leader) : (savedDeck(row.id)?.art ?? null);
  const words = deckWords(deck, load?.cards);
  const problems =
    load && row.id.startsWith('saved:')
      ? checkSetupDeck(deck.spec, load.cards, load.unavailable, deckFormat(row.id)).problems.length
      : 0;
  return (
    <label className="fo-row" data-deck={row.id}>
      <input
        type="radio"
        className="sr-only"
        name={`fo-${group}`}
        value={row.id}
        checked={checked}
        onChange={() => onPick(row.id)}
      />
      <span className="fo-thumb" aria-hidden="true">
        {leader && (
          <ArtChoiceContext.Provider value={art}>
            <CardFace card={leader} plates={false} />
          </ArtChoiceContext.Provider>
        )}
      </span>
      <span className="fo-row-text">
        <span className="fo-row-words">
          <b>{words.name}</b> <span>{words.build}</span>
        </span>{' '}
        {problems > 0 ? (
          <span className="fo-row-rec issue">
            {problems} {problems === 1 ? 'problem' : 'problems'}
          </span>
        ) : (
          <span className="fo-row-rec">{record}</span>
        )}
      </span>
    </label>
  );
}

/** A few choices side by side, one of them on. */
function Segments<T extends string>({
  label,
  value,
  onChange,
  items,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  items: readonly { v: T; label: string }[];
}) {
  const name = useId();
  return (
    <div className="fo-seg" role="radiogroup" aria-label={label}>
      {items.map((i) => (
        <label key={i.v}>
          <input
            type="radio"
            className="sr-only"
            name={name}
            value={i.v}
            checked={i.v === value}
            onChange={() => onChange(i.v)}
          />
          <span>{i.label}</span>
        </label>
      ))}
    </div>
  );
}

const Switch = ({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (on: boolean) => void;
  children: ReactNode;
}) => (
  <label className="fo-switch">
    <span>{children}</span>
    <input
      type="checkbox"
      role="switch"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
  </label>
);

export function OptionsPanel({
  options,
  onChange,
  hot,
  names,
  onBack,
  automation,
}: {
  options: Options;
  onChange: (o: Options) => void;
  hot: boolean;
  names: [string, string];
  onBack: () => void;
  /** What of each deck happens by itself, a line per deck that can be played. */
  automation: string[];
}) {
  return (
    <section className="fo-panel options" aria-labelledby="fo-panel-h" data-testid="panel">
      <button type="button" className="fo-back" onClick={onBack}>
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M7.5 2.5L4 6l3.5 3.5" />
        </svg>
        {hot ? 'Two players' : 'Against'}
      </button>
      <h2 id="fo-panel-h" tabIndex={-1}>
        Game options
      </h2>
      <div className="fo-options">
        <p className="fo-small" aria-hidden="true">
          Who chooses first or second
        </p>
        <Segments
          label="Who chooses first or second"
          value={options.first}
          onChange={(first) => onChange({ ...options, first })}
          items={[
            { v: 'roll', label: 'Roll for it' },
            { v: 'me', label: hot ? names[0] || 'Player 1' : 'I choose' },
            { v: 'opp', label: hot ? names[1] || 'Player 2' : 'AI chooses' },
          ]}
        />
        <Switch
          checked={options.autoSkip}
          onChange={(autoSkip) => onChange({ ...options, autoSkip })}
        >
          Skip steps where you can’t act
        </Switch>
        {!hot && (
          <Switch
            checked={options.alwaysSkip}
            onChange={(alwaysSkip) => onChange({ ...options, alwaysSkip })}
          >
            Skip to my decisions
          </Switch>
        )}
        <label className="fo-seed">
          <span className="fo-small">Seed, for a repeat game</span>
          <input
            className="input"
            inputMode="numeric"
            placeholder="Optional"
            value={options.seed}
            maxLength={15}
            onChange={(e) => onChange({ ...options, seed: e.target.value.replace(/\D/g, '') })}
          />
        </label>
        {!hot && (
          <details className="fo-more">
            <summary>About the levels</summary>
            <ul>
              {LEVELS.map((l) => (
                <li key={l.v}>
                  <b>{l.label}</b> {l.about}.
                </li>
              ))}
            </ul>
          </details>
        )}
        <details className="fo-more">
          <summary>What plays automatically</summary>
          <ul data-testid="automation">
            {automation.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
