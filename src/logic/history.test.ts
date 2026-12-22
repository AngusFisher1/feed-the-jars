import { describe, expect, it } from 'vitest';
import {
  MAX_LOG,
  describeActivity,
  logChips,
  logPay,
  memberName,
  mergeActivity,
  parseActivity,
  undoActivity,
} from './activity';
import type { Activity } from './activity';
import { DEFAULT_SETUP, JAR_IDS } from './config';
import type { ChipKind, JarId } from './config';
import { addChip, allocated, resetPool, undoJar } from './game';
import type { GameState } from './game';
import { mergePaydays, parsePaydays, paydayRows } from './paydays';
import type { Payday } from './paydays';
import { defaultSaved, isSetup } from './storage';
import type { SavedData } from './storage';

let n = 0;
const entry = () => ({ id: `e${++n}`, at: ++n, by: 'me' });
const move = (
  d: SavedData,
  after: GameState,
  kind: 'add' | 'take' | 'dump',
  jar: JarId | null,
): SavedData => ({
  ...d,
  game: after,
  activity: logChips(d.activity, d.game, after, { ...entry(), kind, pool: 'household', jar }),
});
const add = (d: SavedData, jar: JarId, kind: ChipKind = '500') =>
  move(d, addChip(d.game, d.setup, 'household', jar, kind), 'add', jar);

describe('activity', () => {
  it('describes each kind of change', () => {
    let d = add(defaultSaved(), 'savings');
    expect(describeActivity(d.activity[0]!, d.setup)).toBe('added $500 to Savings (Household)');
    d = move(d, undoJar(d.game, 'household', 'savings'), 'take', 'savings');
    expect(describeActivity(d.activity[0]!, d.setup)).toBe('took $500 out of Savings (Household)');
    const after = structuredClone(DEFAULT_SETUP);
    after.amounts.partnerA = 510_000;
    after.amounts.household = 990_000;
    const [pay] = logPay([], DEFAULT_SETUP, after, entry());
    expect(describeActivity(pay!, after)).toBe('changed Partner A from $5,000 to $5,100');
  });

  it('undoes an add under later changes, with its mirrored halves', () => {
    const d = add(add(defaultSaved(), 'savings'), 'fun');
    const u = undoActivity(d, d.activity[1]!.id)!;
    expect(u.game.pools.household.map((c) => c.jar)).toEqual(['fun']);
    expect(u.game.pools.partnerA).toHaveLength(1);
    expect(u.activity[1]!.undone).toBe(true);
    expect(undoActivity(u, d.activity[1]!.id)).toBeNull();
  });

  it('undoes a dump, but not when the money has been used since', () => {
    const full = add(defaultSaved(), 'savings', 'rest');
    const dumped = move(full, resetPool(full.game, 'household'), 'dump', null);
    const back = undoActivity(dumped, dumped.activity[0]!.id)!;
    expect(back.game.pools).toEqual(full.game.pools);
    const used = add(dumped, 'fun', '1k');
    expect(undoActivity(used, dumped.activity[0]!.id)).toBeNull();
  });

  it('undoes a pay change only while it still stands', () => {
    const d = defaultSaved();
    const after = { ...d.setup, amounts: { ...d.setup.amounts, partnerA: 1 } };
    const changed = { ...d, setup: after, activity: logPay([], d.setup, after, entry()) };
    const id = changed.activity[0]!.id;
    expect(undoActivity(changed, id)!.setup).toEqual(d.setup);
    expect(undoActivity({ ...changed, setup: d.setup }, id)).toBeNull();
  });

  it('merges two logs, keeps undone, and stays bounded', () => {
    const d = add(add(defaultSaved(), 'savings'), 'fun');
    const u = undoActivity(d, d.activity[0]!.id)!;
    const m = mergeActivity(d.activity, u.activity);
    expect(m).toHaveLength(2);
    expect(m[0]!.undone).toBe(true);
    const many: Activity[] = Array.from({ length: 200 }, () => ({ ...m[1]!, ...entry() }));
    expect(mergeActivity(many, [])).toHaveLength(MAX_LOG);
    expect(mergeActivity(many, [])[0]!.at).toBe(many.at(-1)!.at);
  });

  it('drops malformed entries', () => {
    const d = add(defaultSaved(), 'savings');
    const raw = JSON.parse(JSON.stringify([...d.activity, { id: 'x' }, null, { kind: 'pay' }]));
    expect(parseActivity(raw, isSetup)).toEqual(d.activity);
  });

  it('uses a partner name only when the email starts with it', () => {
    const setup = { ...DEFAULT_SETUP, partnerAName: 'Sam Lee', partnerBName: 'Ann' };
    expect(memberName('sam.lee@example.com', setup)).toBe('Sam Lee');
    expect(memberName('joanna@example.com', setup)).toBe('joanna');
  });

  it('leaves the pool total right after an undo', () => {
    const d = add(add(defaultSaved(), 'savings'), 'fun');
    expect(allocated(undoActivity(d, d.activity[0]!.id)!.game, 'household')).toBe(50_000);
  });
});

describe('past paydays', () => {
  const jars = (savings: number) =>
    ({ ...Object.fromEntries(JAR_IDS.map((j) => [j, 0])), savings }) as Payday['jars'];
  const payday = (day: string, at: number, savings: number): Payday => ({
    day,
    at,
    pool: 'household',
    total: 1000,
    jars: jars(savings),
  });

  it('keeps the latest finish for each pay period', () => {
    const m = mergePaydays(
      [payday('2026-10-09', 1, 100)],
      [payday('2026-10-12', 2, 150), payday('2026-10-23', 3, 200)],
      '2026-10-09',
    );
    expect(m.map((p) => p.jars.savings)).toEqual([150, 200]);
  });

  it('compares savings with the payday before, newest first', () => {
    const rows = paydayRows(
      [payday('2026-10-09', 1, 100), payday('2026-10-23', 2, 125)],
      'household',
    );
    expect(rows.map((r) => [r.savingsTenths, r.change])).toEqual([
      [125, 25],
      [100, null],
    ]);
  });

  it('drops malformed records', () => {
    const good = payday('2026-10-09', 1, 100);
    expect(parsePaydays([good, { ...good, jars: {} }, 7])).toEqual([good]);
  });
});
