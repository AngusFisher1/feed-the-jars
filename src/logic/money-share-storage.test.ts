import { describe, expect, it } from 'vitest';
import { JAR_IDS } from './config';
import type { JarId } from './config';
import { addChip, emptyGame } from './game';
import { formatCents, parseDollars } from './money';
import { decodeShare, encodeShare, readShareFromSearch, shareUrl, toTenths } from './share';
import {
  OLD_SYNC_KEY,
  STORAGE_KEY,
  defaultSaved,
  loadSaved,
  parseSaved,
  save,
  savedTheme,
} from './storage';

function jars(v: Partial<Record<JarId, number>>): Record<JarId, number> {
  return Object.fromEntries(JAR_IDS.map((j) => [j, v[j] ?? 0])) as Record<JarId, number>;
}

describe('money', () => {
  it('formats cents with grouping and sign', () => {
    expect(formatCents(0)).toBe('$0.00');
    expect(formatCents(5)).toBe('$0.05');
    expect(formatCents(123_456_789)).toBe('$1,234,567.89');
    expect(formatCents(-2_550)).toBe('-$25.50');
  });

  it('parses dollar strings without float error', () => {
    expect(parseDollars('5000')).toBe(500_000);
    expect(parseDollars('$4,800.00')).toBe(480_000);
    expect(parseDollars('0.29')).toBe(29); // 0.29 * 100 in floats is 28.999...
    expect(parseDollars('1.1')).toBe(110);
    expect(parseDollars('1.234')).toBeNull();
    expect(parseDollars('-5')).toBeNull();
    expect(parseDollars('abc')).toBeNull();
  });
});

describe('share', () => {
  it('rounds to tenths that add up to exactly 100% when fully placed', () => {
    const t = toTenths(jars({ housing: 1, groceries: 1, bills: 1 }), 3);
    expect(Object.values(t).reduce((a, b) => a + b, 0)).toBe(1000);
  });

  it('keeps the unplaced share out of the jars', () => {
    const t = toTenths(jars({ housing: 50_000 }), 100_000);
    expect(t.housing).toBe(500);
  });

  it('round-trips through the URL and contains no dollar amounts', () => {
    const t = toTenths(jars({ housing: 345_678, savings: 98_765, fun: 12_345 }), 456_788);
    const url = shareUrl('https://example.github.io/feed-the-jars/?old=1#x', t);
    expect(url).not.toContain('345678');
    expect(url.startsWith('https://example.github.io/feed-the-jars/?split=v1-')).toBe(true);
    expect(readShareFromSearch(new URL(url).search)).toEqual(t);
  });

  it('rejects tampered or malformed links', () => {
    expect(decodeShare(null)).toBeNull();
    expect(decodeShare('v1-1-2-3')).toBeNull();
    expect(decodeShare('v2-0-0-0-0-0-0-0-0')).toBeNull();
    expect(decodeShare('v1-900-200-0-0-0-0-0-0')).toBeNull(); // sums past 100%
    expect(decodeShare('v1-a-0-0-0-0-0-0-0')).toBeNull();
    expect(decodeShare(encodeShare(toTenths(jars({}), 0)))).not.toBeNull();
  });
});

describe('storage', () => {
  it('round-trips saved state', () => {
    const mem = new Map<string, string>();
    const store = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
    };
    const data = defaultSaved();
    data.game = addChip(emptyGame(), data.setup, 'household', 'housing', '1k');
    data.activePool = 'partnerB';
    save(data, store);
    expect(mem.has(STORAGE_KEY)).toBe(true);
    const loaded = loadSaved(store);
    // nextId moves to a fresh lane on every load; everything else comes back as it was.
    expect({ ...loaded, game: { ...loaded.game, nextId: data.game.nextId } }).toEqual(data);
    store.setItem(OLD_SYNC_KEY, '{not json');
    expect(loadSaved(store).setup).toEqual(data.setup);
  });

  it('falls back to defaults on garbage', () => {
    expect(parseSaved('{not json')).toEqual(defaultSaved());
    expect(parseSaved(JSON.stringify({ version: 1, game: { pools: 3 } })).game).toEqual(
      defaultSaved().game,
    );
  });

  it('reads the saved character on its own', () => {
    const holding = (raw: string | null) => ({ getItem: () => raw });
    expect(savedTheme(holding(JSON.stringify({ ...defaultSaved(), theme: 'bee' })))).toBe('bee');
    expect(savedTheme(holding(JSON.stringify({ version: 1, theme: 'wizard' })))).toBeNull();
    expect(savedTheme(holding('{not json'))).toBeNull();
    expect(savedTheme(holding(null))).toBeNull();
  });

  it('survives storage that throws', () => {
    const broken = {
      getItem: () => {
        throw new Error('nope');
      },
      setItem: () => {
        throw new Error('nope');
      },
    };
    expect(loadSaved(broken)).toEqual(defaultSaved());
    expect(() => save(defaultSaved(), broken)).not.toThrow();
  });
});

describe('saved progress (badges, check-ins, tour)', () => {
  it('loads an older save without the new fields', () => {
    const old = { ...defaultSaved(), setupDone: true } as Record<string, unknown>;
    delete old.badges;
    delete old.checkIns;
    delete old.onboardingSeen;
    delete old.paydayAnchor;
    const d = parseSaved(JSON.stringify(old));
    expect(d).toMatchObject({ setupDone: true, badges: {}, checkIns: [], onboardingSeen: false });
    expect(d.paydayAnchor).toBeNull();
  });

  it('converts older check-ins from cents to a ratio, keeping no dollar amounts', () => {
    const d = parseSaved(
      JSON.stringify({
        ...defaultSaved(),
        checkIns: [{ period: 0, day: '2026-10-09', pool: 'household', savings: 1000, bills: 500 }],
      }),
    );
    expect(d.checkIns).toEqual([
      { period: 0, day: '2026-10-09', pool: 'household', savingsToBills: 2 },
    ]);
  });

  it('keeps valid entries and drops malformed ones', () => {
    const d = parseSaved(
      JSON.stringify({
        ...defaultSaved(),
        onboardingSeen: true,
        paydayAnchor: '2026-10-09',
        checkIns: [
          { period: 0, day: '2026-10-09', pool: 'household', savingsToBills: 1.5 },
          { period: 1, day: '2026-10-23', pool: 'household', savingsToBills: null },
          { period: 2, day: '2026-11-06', pool: 'household', savingsToBills: -1 },
          { period: 'x', day: 'nope' },
        ],
        badges: {
          firstJob: { firstDay: '2026-10-09', paydays: 1, lastPeriod: 0 },
          notABadge: { firstDay: '2026-10-09', paydays: 1, lastPeriod: 0 },
          twentyClub: { firstDay: 12 },
        },
      }),
    );
    expect(d.onboardingSeen).toBe(true);
    expect(d.paydayAnchor).toBe('2026-10-09');
    expect(d.checkIns.map((c) => c.savingsToBills)).toEqual([1.5, null]);
    expect(Object.keys(d.badges)).toEqual(['firstJob']);
  });
});
