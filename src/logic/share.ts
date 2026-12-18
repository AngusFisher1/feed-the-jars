import { JAR_IDS } from './config';
import type { JarId } from './config';
import type { Cents } from './money';

/**
 * A shared split carries only percentages (in tenths of a percent), never
 * dollar amounts, so people can compare without exposing income.
 */
export type SharedSplit = Record<JarId, number>;

export const SHARE_PARAM = 'split';
const SHARE_VERSION = 'v1';

/**
 * Convert jar totals to tenths of a percent using largest-remainder rounding,
 * so the parts add up exactly to the rounded allocated share (1000 when every
 * dollar is placed). If a pool is over budget, percentages are of what was
 * allocated, so they still sum to 1000.
 */
export function toTenths(jars: Record<JarId, Cents>, total: Cents): SharedSplit {
  const allocated = JAR_IDS.reduce((s, j) => s + Math.max(0, jars[j]), 0);
  const base = Math.max(total, allocated);
  const out = Object.fromEntries(JAR_IDS.map((j) => [j, 0])) as SharedSplit;
  if (base <= 0 || allocated === 0) return out;

  const target = allocated === base ? 1000 : Math.round((allocated * 1000) / base);
  const rems: { jar: JarId; rem: number }[] = [];
  let sum = 0;
  for (const j of JAR_IDS) {
    const scaled = Math.max(0, jars[j]) * 1000;
    out[j] = Math.floor(scaled / base);
    sum += out[j];
    rems.push({ jar: j, rem: scaled % base });
  }
  rems.sort((x, y) => y.rem - x.rem);
  for (let i = 0; sum < target && i < rems.length; i++, sum++) out[rems[i]!.jar] += 1;
  return out;
}

export function encodeShare(split: SharedSplit): string {
  return `${SHARE_VERSION}-${JAR_IDS.map((j) => split[j]).join('-')}`;
}

export function decodeShare(raw: string | null | undefined): SharedSplit | null {
  if (!raw) return null;
  const parts = raw.split('-');
  if (parts[0] !== SHARE_VERSION || parts.length !== JAR_IDS.length + 1) return null;
  const nums = parts.slice(1).map((p) => (/^\d{1,4}$/.test(p) ? Number(p) : NaN));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 1000)) return null;
  if (nums.reduce((a, b) => a + b, 0) > 1000) return null;
  return Object.fromEntries(JAR_IDS.map((j, i) => [j, nums[i]!])) as SharedSplit;
}

/** Build a share URL from the app's base URL, e.g. https://x.github.io/feed-the-jars/. */
export function shareUrl(baseUrl: string, split: SharedSplit): string {
  const url = new URL(baseUrl);
  url.search = '';
  url.hash = '';
  url.searchParams.set(SHARE_PARAM, encodeShare(split));
  return url.toString();
}

export function readShareFromSearch(search: string): SharedSplit | null {
  return decodeShare(new URLSearchParams(search).get(SHARE_PARAM));
}
