/** The dice load apart from the game, and only for one that rolls: with its board, or before it (`diceAhead`). */
export const loadDice = () => import('./Dice.tsx');
export const diceAhead = () =>
  void loadDice()
    .then((m) => m.loadDiceAhead())
    .catch(() => undefined);
