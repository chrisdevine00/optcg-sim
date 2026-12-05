# Franky against its hard matchups: AI-against-AI numbers (2026-12-05)

What was asked: does the Trigger-proof tech list (2 Nola OP15-069 for 2 Trafalgar Law, a 4th
Monkey.D.Luffy OP18-118 for a Nico Robin) do better than the Standard list against Spandam, Rocks
and Saint Gunko?

**Short answer: these games do not show that it does.** It was no better against Spandam or
Rocks and worse against Saint Gunko. And the Spandam numbers say more about the AI than about the
matchup (see "What the Spandam numbers mean").

## How it was run

- Pirate AI on both sides, fixed search budgets (`budgets: 'iterations'`), 100 games per pairing,
  seeds 9000 to 9099. Franky is seat p1 on even seeds and p2 on odd ones; the seed decides who goes
  first.
- Opponents: the first list of each archetype. Rocks and Saint Gunko from
  `docs/research/meta-lists.json` as of 2026-11-28; Spandam is Bandai's recommended list
  (`app/src/decks/extra-archetypes.ts`).
- Engine with OP18-117 Buster Call built (commit of 2026-12-05).
- No game hit the action cap; every game ended with a winner.

## Results (Franky's wins out of 100)

| Opponent | Standard | Trigger-proof tech | Notes |
|---|---|---|---|
| Spandam (official list) | 12 | 12 | Buster Call cast in 16 and 14 games; Nola's replacement used in 23 tech games |
| Rocks.D.Xebec (list 1) | 40 | 38 | Nola used in 3 games |
| Saint Gunko (list 1) | 53 | 36 | Nola used in 13 games |

With 100 games a win count is good to about ±10 at the usual 95% level. So:

- **Spandam and Rocks: no difference** between the lists.
- **Saint Gunko: the tech list is worse**, by 17 games. That is outside the noise. The likely
  cause is the two Trafalgar Law it gave up (a searcher) and the Nico Robin, not Nola herself, but
  this run does not separate them.

## What the Spandam numbers mean

Franky winning 12 of 100 looked wrong, so the same Spandam list and AI were run against four other
meta decks, 50 games each (Pirate on both sides, same seeds):

| Against Spandam | Wins of 50 |
|---|---|
| Sabo (list 1) | 27 |
| Luffy & Ace (list 1) | 16 |
| Rocks.D.Xebec (list 1) | 6 |
| Kaido (list 1) | 2 |

The AI's Spandam beats almost everything the AI plays, including the most common deck in the meta
44 games to 6. A new deck with one recorded 5-2 finish does not do that between people. So one of
these is true, and this run does not say which:

1. **The AI plays into Life Triggers badly.** It attacks the Leader every turn, each hit gives
   Spandam a card and often a Trigger that removes a Character, and nothing in the AI's playbooks
   knows to make the Leader hit last or to hold attacks. This is the plan a person would use, and
   the AI does not.
2. **Something in the Spandam cards is stronger in the app than on the table.** The Leader's script
   and Buster Call were read again and tested; the eleven CP Trigger cards were scripted in the
   OP-18 wave and have their own tests, but were not re-audited here.

Until that is settled, **the Spandam rows are not evidence about the matchup or about Nola.** They
are evidence that the AI is not a fair stand-in for a person in this matchup.

## What this does and does not support

- It does **not** support adding Nola as the three-card swap tested here. Nola's replacement fired
  in under a quarter of the Spandam games and did not move the result.
- It does **not** show Nola is bad: the AI does not play around Triggers, so it rarely sets up the
  turn where she matters, and the swap cost a searcher.
- It **does** suggest the swap's cost is real against a deck where consistency matters (Saint
  Gunko).
- The AI's Franky is not the owner: its Franky playbook was last measured at 81 wins of 120 against
  a mixed field (DECISIONS 2026-11-29) and knows none of the matchup plans written since.

## Next, if this is pursued

- Find out which of the two explanations holds: re-audit the CP Trigger scripts against their
  texts, and watch a few AI games against Spandam for what the Triggers take.
- Test Nola as a swap that keeps the searchers (for example for 2 Zambai or 2 The Franky Family).
- Test the two cards both linked winning lists run four of: Zoro & Sogeking OP18-027 and
  Monkey.D.Luffy PRB02-005.
- The owner's own record against Spandam, once played, is better evidence than any of this.
