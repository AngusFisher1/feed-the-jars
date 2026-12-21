import { describe, expect, it } from 'vitest';
import type { CheckIn } from '../logic/badges';
import { defaultSaved } from '../logic/storage';
import { applyProgress, mergeProgress, parseProgress, progressOf, sameProgress } from './progress';
import type { Progress } from './progress';

const check = (period: number, day: string, savingsToBills = 1): CheckIn => ({
  period,
  day,
  pool: 'household',
  savingsToBills,
});

const progress = (p: Partial<Progress> = {}): Progress => ({
  version: 1,
  paydayAnchor: '2026-10-09',
  onboardingSeen: false,
  checkIns: [],
  badges: {},
  ...p,
});

describe('what syncs', () => {
  it('carries progress only, never pay amounts, names or jar contents', () => {
    const d = defaultSaved();
    const synced = JSON.stringify(progressOf({ ...d, checkIns: [check(0, '2026-10-09', 1.25)] }));
    expect(synced).not.toMatch(/amounts|partnerAName|partnerBName|game|chips/);
    expect(Object.keys(progressOf(d)).sort()).toEqual(
      ['badges', 'checkIns', 'onboardingSeen', 'paydayAnchor', 'version'].sort(),
    );
  });

  it('applies progress without touching the setup or the game in progress', () => {
    const d = { ...defaultSaved(), setupDone: true, sound: true };
    const next = applyProgress(d, progress({ onboardingSeen: true }));
    expect(next.setup).toBe(d.setup);
    expect(next.game).toBe(d.game);
    expect(next.sound).toBe(true);
    expect(next.onboardingSeen).toBe(true);
  });

  it('rejects malformed rows and drops bad entries from good ones', () => {
    expect(parseProgress(null)).toBeNull();
    expect(parseProgress({ version: 2 })).toBeNull();
    const p = parseProgress({
      version: 1,
      paydayAnchor: 'soon',
      onboardingSeen: 'yes',
      checkIns: [check(0, '2026-10-09'), { period: 1, day: '2026-10-23', savings: 5 }],
      badges: { firstJob: { firstDay: '2026-10-09', paydays: 1, lastPeriod: 0 }, bogus: {} },
    })!;
    expect(p.paydayAnchor).toBeNull();
    expect(p.onboardingSeen).toBe(false);
    expect(p.checkIns).toHaveLength(1);
    expect(Object.keys(p.badges)).toEqual(['firstJob']);
  });
});

describe('merging two devices', () => {
  it('keeps every payday from both, one per pay period', () => {
    const laptop = progress({ checkIns: [check(0, '2026-10-09'), check(1, '2026-10-24')] });
    const phone = progress({ checkIns: [check(1, '2026-10-23'), check(2, '2026-11-06')] });
    const m = mergeProgress(laptop, phone);
    expect(m.checkIns.map((c) => [c.period, c.day])).toEqual([
      [0, '2026-10-09'],
      [1, '2026-10-23'],
      [2, '2026-11-06'],
    ]);
  });

  it('keeps badges earned on either device with the earliest date and most paydays', () => {
    const laptop = progress({
      badges: { firstJob: { firstDay: '2026-10-23', paydays: 3, lastPeriod: 4 } },
    });
    const phone = progress({
      badges: {
        firstJob: { firstDay: '2026-10-09', paydays: 2, lastPeriod: 5 },
        twentyClub: { firstDay: '2026-11-06', paydays: 1, lastPeriod: 2 },
      },
    });
    const m = mergeProgress(laptop, phone);
    expect(m.badges.firstJob).toEqual({ firstDay: '2026-10-09', paydays: 3, lastPeriod: 5 });
    expect(m.badges.twentyClub).toEqual(phone.badges.twentyClub);
  });

  it("uses the account's payday date and re-counts this device's periods from it", () => {
    // The laptop counted from Oct 16, the account from Oct 9: Oct 30 is period 1 vs period 1.5 -> 1.
    const laptop = progress({
      paydayAnchor: '2026-10-16',
      checkIns: [check(1, '2026-10-30')],
      badges: { firstJob: { firstDay: '2026-10-30', paydays: 1, lastPeriod: 1 } },
    });
    const account = progress({ paydayAnchor: '2026-10-09' });
    const m = mergeProgress(laptop, account);
    expect(m.paydayAnchor).toBe('2026-10-09');
    expect(m.checkIns).toEqual([check(1, '2026-10-30')]);
    expect(m.badges.firstJob!.lastPeriod).toBe(1);

    const later = mergeProgress(
      progress({ paydayAnchor: '2026-11-06', checkIns: [check(0, '2026-11-06')] }),
      account,
    );
    expect(later.checkIns[0]!.period).toBe(2);
  });

  it("falls back to this device's payday date when the account has none", () => {
    const m = mergeProgress(
      progress({ paydayAnchor: '2026-10-16' }),
      progress({ paydayAnchor: null }),
    );
    expect(m.paydayAnchor).toBe('2026-10-16');
  });

  it("keeps this device's payday date when it was just edited in Settings", () => {
    const edited = progress({ paydayAnchor: '2026-10-16', checkIns: [check(1, '2026-10-30')] });
    const account = progress({ paydayAnchor: '2026-10-09', checkIns: [check(0, '2026-10-09')] });
    const m = mergeProgress(edited, account, 'local');
    expect(m.paydayAnchor).toBe('2026-10-16');
    expect(m.checkIns.map((c) => [c.period, c.day])).toEqual([
      [-1, '2026-10-09'],
      [1, '2026-10-30'],
    ]);
  });

  it('remembers the tour if either device finished it', () => {
    expect(mergeProgress(progress(), progress({ onboardingSeen: true })).onboardingSeen).toBe(true);
  });

  it('is idempotent, so syncing twice changes nothing', () => {
    const a = progress({
      checkIns: [check(0, '2026-10-09'), check(2, '2026-11-06')],
      badges: { firstJob: { firstDay: '2026-10-09', paydays: 2, lastPeriod: 2 } },
    });
    const b = progress({ checkIns: [check(1, '2026-10-23')], onboardingSeen: true });
    const once = mergeProgress(a, b);
    expect(sameProgress(mergeProgress(once, once), once)).toBe(true);
    expect(sameProgress(mergeProgress(once, b), once)).toBe(true);
    expect(sameProgress(once, a)).toBe(false);
  });
});
