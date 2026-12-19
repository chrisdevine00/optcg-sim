/** Scenery for the OP-07 independent tests, group 3. Public API only. Stats noted where relied on. */
export const G3 = {
  /** ST03-001 Crocodile: Leader, types Baroque Works / The Seven Warlords of the Sea. */
  warlordLeader: 'ST03-001',
  /** ST01-001 Monkey.D.Luffy: Leader, no matching type, no passive text. */
  luffy: 'ST01-001',
  /** OP14-041 Boa Hancock Leader: types Kuja Pirates / Seven Warlords. Its only text is for the opponent's turn. */
  kujaLeader: 'OP14-041',
  /** OP07-059 Foxy Leader: type Foxy Pirates; only a [When Attacking]. */
  foxyLeader: 'OP07-059',
  /** OP12-041 Sanji Leader: types Straw Hat Crew / The Vinsmoke Family; [Activate: Main] and [When Attacking] only. */
  sanjiLeader: 'OP12-041',
  /** OP02-054 Gecko Moria (vanilla): Blue cost 4, 6000, Seven Warlords + Thriller Bark Pirates. */
  moriaVanilla: 'OP02-054',
  /** ST03-002 Edward Weevil (vanilla): Blue cost 3, 5000, Seven Warlords. */
  weevil3: 'ST03-002',
  /** OP07-039 Edward Weevil cost 4 (has a [When Attacking]; only used in hand). */
  weevil4: 'OP07-039',
  /** OP08-048 Sweetpea (vanilla): Amazon Lily, cost 4, 6000. */
  sweetpea: 'OP08-048',
  /** OP16-112 Boa Hancock (vanilla): Kuja Pirates, cost 6, 8000. */
  hancockKuja6: 'OP16-112',
  /** OP11-045 Vinsmoke Niji (vanilla): Vinsmoke Family, cost 5, 6000. */
  niji: 'OP11-045',
  /** EB02-034 Komei (vanilla): Navy / Foxy Pirates, cost 4, 6000. */
  komei: 'EB02-034',
  /** OP06-094 Lola (vanilla): Thriller Bark Pirates, cost 4. */
  lola: 'OP06-094',
  /** ST12-005 Perona (vanilla): Thriller Bark Pirates, cost 4. */
  perona: 'ST12-005',
  /** OP14-101 Oars (vanilla): Thriller Bark Pirates, cost 8. */
  oars: 'OP14-101',
  /** OP03-082 Kumadori (vanilla): CP9, cost 4. */
  kumadori: 'OP03-082',
  /** OP03-087 Nero (vanilla): CP9, cost 3. */
  nero: 'OP03-087',
  /** OP03-084 Jerry (vanilla): CP6, cost 2. */
  jerry: 'OP03-084',
  /** OP18-115 Ten Finger Pistol: Yellow Event cost 4, "[Main] K.O. up to 1 of your opponent's Characters with a cost of 5 or less." (scripted). */
  tenFinger: 'OP18-115',
  /** OP10-060 Barrier-Barrier Pistol: Blue Event cost 5, "[Main] Place up to 1 of your opponent's Characters with 6000 power or less at the bottom of the owner's deck." (scripted). */
  barrier: 'OP10-060',
  /** OP05-102 Gedatsu (NOT scripted: do not use): Yellow cost 5, 6000, [On Play] K.O. up to 1 of your opponent's Characters with a cost equal to or less than the number of your opponent's Life cards. */
  gedatsu: 'OP05-102',
  /** ST01-015 Gum-Gum Jet Pistol (NOT scripted: do not use): Red Event cost 4, "[Main] K.O. up to 1 of your opponent's Characters with 6000 power or less." */
  jetPistol: 'ST01-015',
  /** OP02-011 Vista: Red cost 3, 3000, [On Play] K.O. up to 1 of your opponent's Characters with 3000 power or less. */
  vista: 'OP02-011',
  /** ST03-006 Jinbe: Blue cost 2, 4000, vanilla. */
  jinbe: 'ST03-006',
} as const;

/** The other OP-07 cards under test. */
export const C = {
  moria42: 'OP07-042',
  salome: 'OP07-043',
  mihawk: 'OP07-044',
  law: 'OP07-047',
  doflamingo: 'OP07-048',
  buckin: 'OP07-049',
  sandersonia: 'OP07-050',
  marigold: 'OP07-052',
  ace: 'OP07-053',
  marguerite: 'OP07-054',
  snakeDance: 'OP07-055',
  islandOfWomen: 'OP07-058',
  sanji: 'OP07-061',
  reiju: 'OP07-062',
  capote: 'OP07-063',
  hamburg: 'OP07-068',
  pickles: 'OP07-069',
  bigBun: 'OP07-070',
  monda: 'OP07-074',
  slowBeam: 'OP07-075',
  kaku: 'OP07-080',
  kalifa: 'OP07-081',
  john: 'OP07-082',
  moria83: 'OP07-083',
  spandam: 'OP07-086',
  baskerville: 'OP07-087',
  hancockLeader: 'OP07-038',
  hancock6: 'OP07-051',
} as const;
