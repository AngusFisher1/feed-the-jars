import type { SupabaseClient } from '@supabase/supabase-js';

/*
 * Supabase project for optional accounts. Both values are public by design: the publishable
 * key only works within the row level security policies in supabase/migrations, which limit
 * every signed-in player to their own household. Never put a secret or service_role key here.
 */
export const SUPABASE_URL = 'https://dqsgenwengqhpxhdvmjl.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_eTgd3e4G5ULoSvB3F0B7Ng_Xu7WOJl9';

const PROJECT_REF = new URL(SUPABASE_URL).hostname.split('.')[0]!;
/** Where supabase-js keeps the session; checked without loading the SDK. */
export const AUTH_STORAGE_KEY = `sb-${PROJECT_REF}-auth-token`;

let client: Promise<SupabaseClient> | null = null;

/** The SDK loads on first use, so players who never sign in never download it. */
export function getClient(): Promise<SupabaseClient> {
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    }),
  );
  // A failed download (offline, say) shouldn't stick: the next call tries again.
  client.catch(() => (client = null));
  return client;
}

/*
 * The address a sign-in code was sent to. On a phone, switching to the mail app can reload
 * this page, so the "enter your code" step has to survive that.
 */
const PENDING_KEY = 'feed-the-jars:pending-sign-in';
const PENDING_MS = 60 * 60 * 1000;

export function pendingEmail(now = Date.now()): string | null {
  try {
    const p = JSON.parse(localStorage.getItem(PENDING_KEY) ?? 'null') as {
      email?: unknown;
      at?: unknown;
    } | null;
    if (typeof p?.email !== 'string' || typeof p.at !== 'number') return null;
    return now - p.at < PENDING_MS ? p.email : null;
  } catch {
    return null;
  }
}

export function setPendingEmail(email: string | null): void {
  try {
    if (email) localStorage.setItem(PENDING_KEY, JSON.stringify({ email, at: Date.now() }));
    else localStorage.removeItem(PENDING_KEY);
  } catch {
    // Storage blocked: the code step still works until the page reloads.
  }
}

export function hasStoredSession(): boolean {
  try {
    return globalThis.localStorage?.getItem(AUTH_STORAGE_KEY) != null;
  } catch {
    return false;
  }
}

const AUTH_PARAMS = ['code', 'error', 'error_code', 'error_description'];

/** True when the page was opened from a sign-in email (or its error redirect). */
export function isAuthRedirect(loc: Pick<Location, 'search' | 'hash'> = window.location): boolean {
  const q = new URLSearchParams(loc.search);
  const h = new URLSearchParams(loc.hash.replace(/^#/, ''));
  return AUTH_PARAMS.some((k) => q.has(k) || h.has(k)) || h.has('access_token');
}

/** A sign-in link that failed (expired, already used) says why in the URL. */
export function authRedirectError(loc: Pick<Location, 'search' | 'hash'> = window.location) {
  const q = new URLSearchParams(loc.search);
  const h = new URLSearchParams(loc.hash.replace(/^#/, ''));
  const code = q.get('error_code') ?? h.get('error_code');
  if (code === 'otp_expired')
    return 'That sign-in link has expired or was already used. Send a new one.';
  const description = q.get('error_description') ?? h.get('error_description');
  return description ? `Sign-in failed: ${description}` : null;
}

/** Drop sign-in parameters from the address bar once handled. */
export function cleanAuthParams(): void {
  const url = new URL(window.location.href);
  for (const k of AUTH_PARAMS) url.searchParams.delete(k);
  if (isAuthRedirect({ search: '', hash: url.hash })) url.hash = '';
  window.history.replaceState(null, '', url.toString());
}
