/**
 * The cards of a sheet (place.ts): what a search, a trash or another effect shows this player, laid out
 * large to be read, tapped and scrolled. The sheet itself, its question and its buttons are the
 * decision panel's (Decision.tsx).
 */
import type { MouseEvent, ReactNode } from 'react';
import type { CardDeco } from '../board/Board.tsx';
import { BoardCard } from '../board/BoardCard.tsx';
import { RATIO, type Layout } from '../board/layout.ts';
import { cardAccessibleName } from '../game/text.ts';
import type { G } from '../game/ui.ts';
import { BattleNumbers, findCard, pickState, type FloatAt } from '../rail/Decision.tsx';
import { besideSpot, centreSpot, MIDLINE, resultSpot, type MatPlace } from './place.ts';

const GAP = 12;
/** The sheet's title, question and buttons, and the marks above the cards. */
const REST = 180;

/** The line under a card that cannot be chosen: nothing is laid over a card (board.md 2.6). */
const LABEL = 22;
/** Its words' width: a smaller card has this much room, so that two of them do not run together. */
const LABEL_W = 96;

/** The cards as large as fit in one row; smaller than this they wrap, and the sheet scrolls. */
function cardWidth({ mat, card }: Layout, n: number, label: number): number {
  const { w, h } = mat!.sheet;
  const row = Math.min((h - REST - label) / RATIO, (w - 32 - (n - 1) * GAP) / n, card.w * 1.6);
  return Math.round(Math.max(row, card.w * 0.9));
}

export function SheetCards({
  g,
  deco,
  focused,
  onFocusAt,
  onCard,
  onPreview,
}: {
  g: G;
  deco: (handle: string) => CardDeco;
  /** The card that is the Tab stop. */
  focused: number;
  onFocusAt: (i: number) => void;
  onCard: (handle: string, e: MouseEvent<HTMLElement>) => void;
  onPreview: (handle: string | null, how: 'hover' | 'focus') => void;
}) {
  const kind = g.legal.kind;
  const pick = kind === 'choose' ? pickState(g) : null;
  // The sheet covers your side, so it also has any card there that can be chosen.
  const cards = [
    ...g.looked,
    ...[...g.legal.picks.keys()].flatMap((h) =>
      g.looked.some((c) => c.handle === h) ? [] : (findCard(g, h) ?? []),
    ),
  ];
  const isOff = (h: string) => !!pick && !g.legal.picks.has(h);
  // Every card has the line's room if one needs it, so that they stand in a row.
  const label = cards.some((c) => isOff(c.handle)) ? LABEL : 0;
  const w = cardWidth(g.L, cards.length, label);
  const size = { w, h: Math.round(w * RATIO) };
  const slot = label ? Math.max(w, LABEL_W) : w;
  return (
    <>
      {/* (One line: a low window needs the other for the cards.) */}
      <div className="mat-sheet-ask">
        {kind !== 'optional' && <p className="dec-lead">{g.view.decision?.prompt}</p>}
        {pick && (
          <p className="count-line" role="status">
            {pick.chosen.length} of {pick.min === pick.max ? pick.max : `up to ${pick.max}`} chosen
          </p>
        )}
        {kind === 'order' && <p className="subtle">Tap the card that goes next.</p>}
      </div>
      <div className="mat-sheet-cards" role="group" aria-label="Cards shown to you">
        {cards.map((c, i) => {
          const d = deco(c.handle);
          const off = isOff(c.handle);
          const at = pick ? pick.chosen.indexOf(c.handle) : -1;
          const extra = off
            ? ['can’t be chosen for this effect']
            : at >= 0
              ? [`chosen, ${at + 1} of ${pick!.max}`]
              : [];
          const owner = g.cardOf(c.handle)?.owner ?? g.me;
          const whose = g.names.hotseat
            ? `${g.names.player[owner]}’s`
            : owner === g.me
              ? 'Your'
              : 'Opponent’s';
          return (
            <div
              key={c.handle}
              className="mat-sheet-card"
              style={{ width: slot, height: size.h + label }}
            >
              <BoardCard
                view={c}
                def={c.card ? g.cards.get(c.card) : undefined}
                box={{ x: (slot - w) / 2, y: 0, ...size }}
                size={size}
                className={off ? 'off' : ''}
                roomy={g.L.density === 'roomy'}
                label={cardAccessibleName(c, {
                  cards: g.cards,
                  owner: whose,
                  zone: 'hand',
                  ownersTurn: g.view.turn.activePlayer === owner,
                  extra,
                })}
                zone="hand"
                donLive={false}
                glyph={d.glyph ?? null}
                legal={d.legal ?? false}
                subject={false}
                pick={d.pick ?? false}
                selected={d.selected ?? false}
                dim={false}
                acting={null}
                battle={false}
                raised={false}
                chips={d.chips ?? []}
                tabIndex={focused === i ? 0 : -1}
                dataZone="spread"
                dataItem={i}
                onClick={(e) => {
                  const next = g.legal.order.find(
                    (a) => a.type === 'order' && a.first === c.handle,
                  );
                  if (next) g.act(next);
                  else onCard(c.handle, e);
                }}
                onKeyDown={() => undefined}
                onFocus={() => {
                  onFocusAt(i);
                  onPreview(c.handle, 'focus');
                }}
                onPointerEnter={() => onPreview(c.handle, 'hover')}
                onPointerLeave={() => onPreview(null, 'hover')}
              />
              {off && (
                <span className="spread-off" aria-hidden="true">
                  Can’t be chosen
                </span>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

/** What a prompt on the mat has besides its anchor: how it finds its place, or the sheet it is in. */
export function matFloat(
  g: G,
  place: MatPlace,
  anchor: string,
  away: ReactNode,
  cards: ReactNode,
): Partial<FloatAt> {
  if (place === 'sheet') {
    const { x, y, w, h } = g.L.mat!.sheet;
    const H = g.L.H;
    // Down to the window's edge, with its buttons above the home indicator.
    const sheet = { left: x, width: w, maxHeight: H - y, paddingBottom: H - y - h };
    return { sheet, away, ...(g.looked.length > 0 ? { cards } : {}) };
  }
  if (g.view.result)
    return {
      find: resultSpot,
      // (The rail has its own way home. A friend game's Leave is one.)
      away: g.ctl.friend ? null : (
        <button type="button" className="btn" id="home-btn" onClick={g.onHome}>
          Home
        </button>
      ),
    };
  const { battle, decision } = g.view;
  return {
    find: anchor === MIDLINE ? centreSpot : besideSpot,
    // The numbers stay through an effect's question in the middle of a battle.
    ...(battle &&
    g.mine &&
    ['optional', 'choose', 'order'].includes(decision?.kind ?? '') &&
    g.cardOf(battle.attacker) &&
    g.cardOf(battle.target)
      ? { lead: <BattleNumbers g={g} sim={null} perspective="watch" /> }
      : {}),
  };
}
