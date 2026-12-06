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

## Why the AI's Spandam wins so much: investigated the same day

**No card error was found, and one AI error was found and fixed. What is left is how the deck works
against an opponent that attacks the Leader every turn.**

### 1. The cards

Every card of the official list with an effect was read again against its printed text: the Leader,
Buster Call, Spandam OP18-105, Funkfreed, Blueno, Charlotte Pudding OP17-109, Borsalino, Fukurou,
Kalifa, Kaku, Jabra, Rob Lucci, Marshall.D.Teach and Iron Body Empty Tree. All match. Nothing in
the game logs was illegal.

### 2. The AI did not know the list (fixed)

Spandam is not in the meta file, so the AI guessed a Spandam player's hidden cards from the
synthetic prior, which for a Leader newer than the frequency table is every colour's most played
cards. The Spandam AI, meanwhile, knew its opponent's real lists. The AI now reads
`docs/research/extra-lists.json` for its prior as well. Wins of 100 against Spandam, before and
after:

| Deck | Before | After |
|---|---|---|
| Franky · Standard | 12 | 18 |
| Franky · Trigger-proof tech | 12 | 20 |
| Rocks.D.Xebec (list 1) | 12 (6 of 50) | 21 |
| Sabo (list 1) | 54 (27 of 50) | 68 |

### 3. What happens in the games

Thirty games each of Rocks and of Franky · Standard against Spandam, counted from the events
(before the fix; per game):

| | Rocks | Franky |
|---|---|---|
| Attacks on Spandam's Leader | 7.7 | 8.4 |
| Damage those dealt | 4.1 | 4.5 |
| Life cards with a [Trigger] turned up | 2.1 | 2.3 |
| Own Characters removed on its own turn (a Trigger) | 1.8 | 2.7 |
| Life Spandam added during the game | 1.8 | 2.5 |
| Own Life trashed by an effect | 0.5 | 0.9 |
| Spandam's Leader ability used | 0.1 | 0.3 |

So the AI's Spandam barely uses its Leader. It wins because the attacker loses two or three
Characters a game on its own turn to Triggers, and Spandam ends up with six or more Life to get
through. The Pirate AI attacks the Leader every turn regardless.

### 4. The deck that beats it

Sabo wins 68 of 100. Sabo's large Characters gain +12 cost, so no Trigger of the list ("cost 8 or
less", "cost 6 or less") can take them. That fits the mechanism in 3, and it is the one piece of
evidence here for "bodies the Triggers cannot reach".

### 5. Franky's list does not move it

Five Franky lists against Spandam after the fix, 100 games each:

| List | Wins |
|---|---|
| Bandai's recommended Franky list (3 Chopper, 2 Shanks, 4 Zoro & Sogeking) | 24 |
| Shumai's 1st-place list (4 Zoro & Sogeking, 4 Monkey.D.Luffy PRB02-005) | 21 |
| Franky · Trigger-proof tech | 20 |
| Standard with 3 Chopper OP18-029 for 3 Zambai | 20 |
| Franky · Standard | 18 |

All inside the noise of one another. In the AI's hands no list tested gets Franky above about one
game in four. **The list is not the lever; how the deck is played is,** and the AI does not play
the plan a person would (attack early, then make the Leader hit last; hold attacks into face-up
Triggers; keep Monkey.D.Luffy and a Rush attacker for the turn after Buster Call).

### 6. A stronger pilot, and two lists the owner approved (later the same day)

The owner asked for a Spandam-beating list and approved two to test. First the pilot: with the
Warlord AI playing Franky · Standard against the Pirate AI's Spandam, Franky won **20 of 40**, against
18 of 100 when both were Pirate. So the lists were tested with **Warlord on both sides**, the fair
version of that, about 60 games each (seeds 9000 up; Franky p1 on even seeds):

| List | Swaps from Standard | Wins |
|---|---|---|
| Franky · Standard | none | 13 of 60 (22%) |
| A: Banish top end | +3 Queen OP17-065, +1 Monkey.D.Luffy OP18-118; −3 Zambai, −1 Monkey.D.Luffy EB02-061 | 17 of 64 (27%) |
| B: Shields | +2 Nola OP15-069, +3 Sanji OP18-026; −2 Trafalgar Law, −2 Nico Robin, −1 Monkey.D.Luffy EB02-061 | 16 of 64 (25%) |

With about 60 games a result is good to roughly ±11 points, so these three are the same number.
The 20 of 40 was the stronger AI beating the weaker one, not Franky beating Spandam: at equal
strength Franky wins about one game in four, at Pirate and at Warlord alike, with seven different
lists now tried between the two tiers.

**Neither approved list is supported, and no list change tested so far is.**

### 7. What Franky's wins have in common (2026-12-06)

The owner asked to stop trying lists and look at the games Franky wins. 500 games of Franky ·
Standard against the official Spandam list, Pirate AI on both sides, seeds 20000 to 20499, every
event counted. Franky won **112 (22.4%)**, in line with every run before.

**Things that made no difference:** going first (23% against 22%), a redrawn opening hand, two or
more Stages or a searcher in the opening hand, and how much damage Franky had dealt by its third turn.

**Things that went with winning:**

| | Franky's win rate |
|---|---|
| Characters on Franky's board at the start of its turn 4: none / 1 / 2 / 3 / 4 or more | 10% / 19% / 22% / 27% / 30% |
| Monkey.D.Luffy OP18-118 played (games that reached Franky's turn 6) | 34%, against 16% when not |
| Franky (6) played by Franky's turn 4 (games that reached turn 5) | 26%, against 17% |
| Three or more attacks on Spandam's Leader in Franky's first three turns | 7% (28 games) |

Attacking the Leader early cost Characters: no early Leader attacks lost 0.02 Characters to
Triggers in those turns and had 2.9 on the board at turn 4; three or more lost 0.64 and had 1.1.

**Things on Spandam's side, which Franky does not choose:** Franky won 14% when Spandam played Kaku
(26% when not), 17% with Rob Lucci (30%), 19% with Marshall.D.Teach (25%), 13% when Fukurou's
Trigger turned up. And the AI's Spandam played its own deck badly in two ways: it used its Leader's
Life ability in **20 of 500 games**, and when it cast Buster Call (105 games) Franky won **45%**,
twice its usual rate.

**The test of the strongest Franky-side signal.** "Don't attack early, build the board" was tried
directly, on the same 500 seeds, with the AI's Franky told to hold its attacks:

| Plan | Wins of 500 | Board at turn 4 | Spandam's Life at turn 4 |
|---|---|---|---|
| As it plays now | 112 (22.4%) | 2.13 | 3.82 |
| No attacks in its first 3 turns | 98 (19.6%) | 2.70 | 4.57 |
| No attacks in its first 2 turns | 115 (23.0%) | 2.27 | 4.23 |

Holding back built the wider board and lost fewer Characters, as the correlation said, and did not
win more games: Spandam simply kept its Life. So the wide board went with winning because good
draws give both, not because not attacking produces wins. **The correlation was not a plan.**

Also: on the same seed, a small change in Franky's play flipped about one game in four (120 of 500
pairs), so a single game in this matchup says very little.

**What the study supports:**

- Nothing Franky chooses, in its list or in how it opens, moved the result in any test so far.
- The games are decided mostly by Spandam's draws (its 7 to 10 cost bodies and its removal
  Triggers) and by Franky landing Monkey.D.Luffy OP18-118, the one body no Trigger reaches.
- The AI's Spandam is weaker than the deck: it hardly uses its Leader and casts Buster Call when it
  should not. A person playing Spandam well would likely beat Franky more often, not less.
- **The matchup looks unfavourable for Franky.** Time spent on Rocks (40 of 100 at Pirate) and Saint
  Gunko (53 of 100) is likely to pay more than time spent on Spandam.

### What is still not known

- Whether a person playing that plan does much better. Nothing here can show it: the owner's own
  games against the AI's Spandam will.
- Whether Spandam is this strong between people. The deck has one recorded 5-2 online finish.

## Next, if this is pursued

- Teach the AI the plan against a Trigger deck (the Leader hit last, no attack into a face-up
  removal Trigger without a reason), then run these batches again. Until then an AI number against
  Spandam measures the AI.
- Test Nola as a swap that keeps the searchers (for example for 2 Zambai or 2 The Franky Family).
- Test the two cards both linked winning lists run four of: Zoro & Sogeking OP18-027 and
  Monkey.D.Luffy PRB02-005.
- The owner's own record against Spandam, once played, is better evidence than any of this.
