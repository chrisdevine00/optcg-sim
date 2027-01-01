/**
 * Import a deck (flows F17 step 4; design 2027-01-01): paste a list, a code or a link, or choose a file;
 * see the deck, fix or drop each line with a problem, name it, save it. Nothing changes before "Save
 * deck", and a deck that has cards is never written over: what is saved is a new one.
 */
import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { parseDeckText, type Card } from '@optcg/cards';
import { cleanDeckName, MAX_CARDS, MAX_NAME } from '@optcg/cards/deckcode';
import { CardFace } from '../art/index.ts';
import { verdictOf } from './builder/filters.ts';
import { formatOf, jsonName, knownArt, take, type Draft, type Taken } from './importing.ts';
import { sanitizeJsonDeck } from './keys.ts';
import { DECK_SIZE, issuesOf } from './model.ts';
import { freeName, isUnnamed, suggestName } from './naming.ts';
import { NEW_DECK, savedDecks, type SavedDeck } from './store.ts';

const BLOCKING = new Set(['unknownCard', 'syntax', 'extraLeader']);
/** A text file of a deck is a few thousand bytes. */
const MAX_FILE = 100_000;

export type Imported = Pick<SavedDeck, 'name' | 'leader' | 'main' | 'format' | 'art'> &
  Pick<Partial<SavedDeck>, 'allowPreview' | 'autoName'>;

export function ImportDialog({
  cards,
  draft,
  onDraft,
  into,
  link,
  onSave,
  onClose,
}: {
  /** Not there yet when a link opened the page. */
  cards: ReadonlyMap<string, Card> | null;
  /** What was in the window when it was last open: Esc never loses a pasted list (M6-16). */
  draft: Draft;
  onDraft: (d: Draft) => void;
  /** The empty deck that the cards go into. Without one they are a new deck. */
  into?: SavedDeck;
  /** What a link that opened the page carried. */
  link?: string;
  onSave: (deck: Imported) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [first] = useState(() => (link === undefined ? take(draft.text, draft) : take(link)));
  const [now, setNow] = useState<Draft>(first.draft);
  const [problem, setProblem] = useState(first.problem);
  /** The problem is with a file or a paste that was not taken: the deck before it is still good. */
  const [kept, setKept] = useState(first.kept ?? false);
  const stop = !!problem && !kept;
  const [typed, setTyped] = useState<string | null>(null);
  /** With a link there is a deck to look at, not a box to fill. */
  const [box, setBox] = useState(link === undefined || first.problem !== undefined);
  const { text } = now;

  const put = (r: Taken) => {
    setNow(r.draft);
    setProblem(r.problem);
    setKept(r.kept ?? false);
    if (r.fresh) setTyped(null);
    onDraft(r.draft);
  };
  const refuse = (words: string) => {
    setProblem(words);
    setKept(!stop);
  };
  /** A line fixed or dropped with its button: the same deck, however much of it goes. */
  const fix = (next: string[]) => put({ draft: { ...now, text: next.join('\n') }, fresh: false });

  useEffect(() => {
    const d = ref.current!;
    // No close() on cleanup: StrictMode's second run would fire `close` and unmount the dialog.
    if (!d.open) d.showModal();
    // The paste box is where the dialog starts (M6-16); showModal would pick Close.
    (d.querySelector<HTMLTextAreaElement>('#import-text') ?? title.current)?.focus();
  }, []);

  const byName = useMemo(() => {
    const m = new Map<string, Card[]>();
    for (const c of cards?.values() ?? []) {
      const k = c.name.toLowerCase();
      m.set(k, [...(m.get(k) ?? []), c]);
    }
    return (n: string) => m.get(n.toLowerCase()) ?? [];
  }, [cards]);
  // Parsing is cheap; it runs on every edit so the report is always current.
  // A JSON entry the parser would clamp or ignore is named first and left out (review M6-11).
  const json = useMemo(() => sanitizeJsonDeck(stop ? '' : text), [stop, text]);
  const parsed = useMemo(
    () => parseDeckText(cards ? json.text : '', (id) => cards?.get(id), byName),
    [json, cards, byName],
  );
  const leader = parsed.leader ?? into?.leader ?? null;
  const deck = useMemo((): Omit<Imported, 'name'> => {
    const d = { leader, main: parsed.main };
    const format =
      now.with?.format ?? (into?.format === 'extra' ? 'extra' : formatOf(d, cards ?? new Map()));
    return {
      ...d,
      format,
      ...((now.with?.allowPreview ?? into?.allowPreview) ? { allowPreview: true } : {}),
      art: { ...into?.art, ...knownArt(now.with?.art, cards ?? new Map()) },
    };
  }, [leader, parsed.main, now.with, into, cards]);
  const issues = useMemo(() => issuesOf(deck as SavedDeck, (id) => cards?.get(id)), [deck, cards]);
  const legal = !!leader && !issues.some((i) => i.severity === 'error');

  const bad = parsed.lines.filter((l) => BLOCKING.has(l.status));
  const skipped = json.problems;
  const wrong = bad.length + skipped.length;
  const count = parsed.main.length;
  const any = !!parsed.leader || count > 0;
  const blocker = stop
    ? null
    : bad[0]
      ? `Fix or drop line ${bad[0].line} first`
      : count > MAX_CARDS
        ? `This list has ${count} cards. A deck has ${DECK_SIZE}.`
        : null;

  // The name: what the player types, else the deck's own, else what came with the cards, else the Leader.
  const given = now.with?.name || jsonName(text);
  const others = savedDecks().filter((d) => d.id !== into?.id);
  const face = leader ? cards?.get(leader) : undefined;
  const named = into && !isUnnamed(into) ? into.name : given ? freeName(given, others) : '';
  const auto = named || (face ? suggestName(face.name, others) : NEW_DECK);
  const own = cleanDeckName(typed ?? '');

  const lines = text.split(/\r?\n/);
  const setLine = (n: number, to: string | null) => {
    const next = lines.slice();
    if (to === null) next.splice(n - 1, 1);
    else next[n - 1] = to;
    fix(next);
  };
  const dropAll = () => {
    const gone = new Set(bad.map((l) => l.line));
    fix(lines.filter((_, i) => !gone.has(i + 1)));
  };
  const open = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > MAX_FILE) return refuse('That file is too big to be a deck list.');
    try {
      put(take(await f.text(), now));
    } catch {
      refuse('That file could not be read. Try again, or paste the list.');
    }
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    void open(e.dataTransfer.files[0]);
  };
  const notes = (id: string | undefined): string[] =>
    id ? issues.filter((i) => i.cards.includes(id)).map((i) => i.message) : [];
  const save = () =>
    onSave({
      ...deck,
      name: own || auto,
      ...(!own && !named ? { autoName: true } : {}),
    });

  return (
    <dialog
      ref={ref}
      className={`deck-dialog deck-io${box ? '' : ' narrow'}`}
      aria-labelledby="import-title"
      onClose={onClose}
    >
      <div className="deck-dialog-head">
        <h2 id="import-title" ref={title} tabIndex={-1}>
          Import a deck
        </h2>
        <button type="button" className="iconbtn" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </div>
      <div className={`deck-dialog-body import-body${box ? '' : ' one'}`}>
        {box && (
          <div className="field" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
            <label htmlFor="import-text">Paste a list, a deck code or a link</label>
            <textarea
              id="import-text"
              className="input import-text"
              value={text}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              aria-describedby={problem ? 'import-problem' : undefined}
              aria-invalid={stop ? true : undefined}
              onChange={(e) => put(take(e.target.value, now))}
              placeholder={'1xOP17-039\n4xOP17-040\n4 Nami OP01-016'}
            />
            <input
              ref={file}
              type="file"
              hidden
              data-testid="import-file"
              accept=".txt,.json,text/plain,application/json"
              onChange={(e) => {
                void open(e.target.files?.[0]);
                // The same file can be chosen again after it was changed.
                e.target.value = '';
              }}
            />
            <button type="button" className="btn" onClick={() => file.current?.click()}>
              Choose a file
            </button>
          </div>
        )}
        <div className="import-report">
          {problem && (
            <p id="import-problem" className="danger import-problem" role="alert">
              {problem}
            </p>
          )}
          {stop ? null : !cards ? (
            <p role="status">Loading cards…</p>
          ) : (
            <>
              {any && (
                <div className="import-deck">
                  {face && (
                    <span className="import-leader" aria-hidden="true">
                      <CardFace
                        card={face}
                        artwork={face.artworks.find((a) => a.artworkId === deck.art[face.id])}
                        tile
                      />
                    </span>
                  )}
                  <div className="field">
                    <label htmlFor="import-name">Name</label>
                    <input
                      id="import-name"
                      className="input"
                      autoComplete="off"
                      maxLength={MAX_NAME}
                      value={typed ?? auto}
                      placeholder={auto}
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => setTyped(e.target.value)}
                    />
                    <p className="import-verdict">
                      {count} {count === 1 ? 'card' : 'cards'} ·{' '}
                      {leader
                        ? verdictOf(deck, legal)
                        : 'No Leader in this list. Choose one after you save.'}
                    </p>
                  </div>
                </div>
              )}
              <p className={any && !wrong ? 'sr-only' : 'import-summary'} role="status">
                {parsed.lines.length === 0 && !skipped.length
                  ? 'The deck shows here.'
                  : wrong
                    ? `${wrong} ${wrong === 1 ? 'problem' : 'problems'}`
                    : `${parsed.lines.length} lines read, no problems.`}
              </p>
              {bad.length > 1 && (
                <button type="button" className="btn small" onClick={dropAll}>
                  Drop all {bad.length} lines
                </button>
              )}
              {skipped.length > 0 && (
                <ul className="import-skipped" aria-label="Entries skipped">
                  {skipped.map((m) => (
                    <li key={m} className="bad">
                      <span className="danger">{m}</span>
                    </li>
                  ))}
                </ul>
              )}
              <ol className="import-lines" aria-label="Cards">
                {parsed.lines.map((l, i) => {
                  const isBad = BLOCKING.has(l.status);
                  const about = [
                    ...(l.status === 'nameMismatch' && l.message ? [l.message] : []),
                    ...(isBad ? [] : notes(l.id)),
                  ];
                  return (
                    <li
                      key={`${l.line}-${i}`}
                      className={isBad ? 'bad' : about.length ? 'warn' : ''}
                    >
                      <span className="import-n">
                        {isBad
                          ? `Line ${l.line}`
                          : l.status === 'leader'
                            ? 'Leader'
                            : `${l.count} ×`}
                      </span>
                      <span>
                        {isBad ? (
                          <>
                            <span className="danger">{l.message}</span>
                            <span className="import-fixes">
                              {l.suggestion && (
                                <button
                                  type="button"
                                  className="btn small"
                                  onClick={() => setLine(l.line, `${l.count ?? 1}x${l.suggestion}`)}
                                >
                                  Use {l.suggestion}
                                </button>
                              )}
                              <button
                                type="button"
                                className="btn small"
                                onClick={() => setLine(l.line, null)}
                              >
                                Drop line
                              </button>
                            </span>
                          </>
                        ) : (
                          <>
                            {cards.get(l.id!)?.name} <span className="muted num">{l.id}</span>
                            {about.map((n) => (
                              <span key={n} className="import-note">
                                {n}
                              </span>
                            ))}
                          </>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </div>
      </div>
      <div className="deck-dialog-foot">
        {!box && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              setBox(true);
              requestAnimationFrame(() =>
                ref.current?.querySelector<HTMLElement>('#import-text')?.focus(),
              );
            }}
          >
            Change the list
          </button>
        )}
        {blocker && <span className="danger small">{blocker}</span>}
        <span className="import-end">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn primary"
            disabled={!cards || !any || stop || !!blocker}
            onClick={save}
          >
            Save deck
          </button>
        </span>
      </div>
    </dialog>
  );
}
