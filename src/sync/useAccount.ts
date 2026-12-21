import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SavedData } from '../logic/storage';
import {
  authRedirectError,
  cleanAuthParams,
  getClient,
  hasStoredSession,
  isAuthRedirect,
} from './client';
import { applyProgress, mergeProgress, parseProgress, progressOf, sameProgress } from './progress';
import type { Progress } from './progress';

export type AccountPhase = 'checking' | 'signedOut' | 'linkSent' | 'signedIn';
export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

export interface Account {
  phase: AccountPhase;
  email: string | null;
  sync: SyncStatus;
  lastSynced: Date | null;
  message: string | null;
  sendLink: (email: string) => Promise<void>;
  resetLink: () => void;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  syncNow: () => void;
}

const SYNC_DELAY_MS = 1500;

function friendly(e: unknown): string {
  const msg = e instanceof Error ? e.message : String((e as { message?: unknown })?.message ?? e);
  if (/rate limit/i.test(msg))
    return 'Too many sign-in emails just now. Try again in a little while.';
  if (/fetch|network|offline/i.test(msg))
    return "Couldn't reach the server. Your progress is safe on this device.";
  return msg || 'Something went wrong.';
}

/**
 * Optional account that syncs progress (badges, check-ins, payday date, tour) between devices.
 * This device's localStorage stays the source of truth: the game never waits on the network,
 * and signing out or losing connection changes nothing locally.
 */
export function useAccount(
  data: SavedData,
  update: (fn: (d: SavedData) => SavedData) => void,
): Account {
  const [phase, setPhase] = useState<AccountPhase>(() =>
    hasStoredSession() || isAuthRedirect() ? 'checking' : 'signedOut',
  );
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [sync, setSync] = useState<SyncStatus>('idle');
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const dataRef = useRef(data);
  const lastSyncedRef = useRef<Progress | null>(null);
  const chainRef = useRef<Promise<void>>(Promise.resolve());
  const connectedRef = useRef(false);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  /** Load the SDK once and follow the session. */
  const connect = useCallback(async () => {
    const sb = await getClient();
    if (connectedRef.current) return sb;
    connectedRef.current = true;
    sb.auth.onAuthStateChange((_event, session) => {
      // No awaiting Supabase calls in here: the SDK holds a lock during this callback.
      setUserId(session?.user.id ?? null);
      setEmail((prev) => session?.user.email ?? prev);
      setPhase((prev) => (session ? 'signedIn' : prev === 'linkSent' ? prev : 'signedOut'));
      if (!session) lastSyncedRef.current = null;
    });
    return sb;
  }, []);

  // Returning player or a click from the sign-in email: pick the session up.
  useEffect(() => {
    if (!hasStoredSession() && !isAuthRedirect()) return;
    const fromEmail = isAuthRedirect();
    const error = fromEmail ? authRedirectError() : null;
    void connect()
      .then((sb) => sb.auth.getSession())
      .then(({ data: { session } }) => {
        if (fromEmail) cleanAuthParams();
        if (error) setMessage(error);
        if (!session) setPhase('signedOut');
      })
      .catch((e: unknown) => {
        setMessage(friendly(e));
        setPhase('signedOut');
      });
  }, [connect]);

  /** Pull, merge, apply, push. Runs one at a time. */
  const runSync = useCallback(
    (uid: string) => {
      chainRef.current = chainRef.current.then(async () => {
        setSync('syncing');
        try {
          const sb = await getClient();
          const { data: row, error } = await sb
            .from('saves')
            .select('data')
            .eq('user_id', uid)
            .maybeSingle();
          if (error) throw error;
          const remote = parseProgress(row?.data);
          const local = progressOf(dataRef.current);
          const last = lastSyncedRef.current;
          // A payday date edited here since the last sync beats the account's older one.
          const anchorFrom =
            last?.paydayAnchor && local.paydayAnchor !== last.paydayAnchor ? 'local' : 'remote';
          const merged = remote ? mergeProgress(local, remote, anchorFrom) : local;

          if (!sameProgress(merged, local)) {
            // Re-merge against the latest state, in case a chip landed while we waited.
            update((d) => applyProgress(d, mergeProgress(progressOf(d), merged)));
          }
          if (!remote || !sameProgress(merged, remote)) {
            const { error: writeError } = await sb
              .from('saves')
              .upsert({ user_id: uid, data: merged });
            if (writeError) throw writeError;
          }
          lastSyncedRef.current = merged;
          setLastSynced(new Date());
          setSync('synced');
          setMessage(null);
        } catch (e) {
          setSync('error');
          setMessage(friendly(e));
        }
      });
    },
    [update],
  );

  // Sync on sign-in, then shortly after any change to progress.
  const progressKey = useMemo(() => JSON.stringify(progressOf(data)), [data]);
  useEffect(() => {
    if (!userId) return;
    const last = lastSyncedRef.current;
    if (last && JSON.stringify(last) === progressKey) return;
    const t = setTimeout(() => runSync(userId), last ? SYNC_DELAY_MS : 0);
    return () => clearTimeout(t);
  }, [userId, progressKey, runSync]);

  // Coming back to the tab picks up anything earned on another device.
  useEffect(() => {
    if (!userId) return;
    const onVisible = () => document.visibilityState === 'visible' && runSync(userId);
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [userId, runSync]);

  const sendLink = useCallback(
    async (address: string) => {
      setMessage(null);
      try {
        const sb = await connect();
        const { error } = await sb.auth.signInWithOtp({
          email: address,
          options: {
            emailRedirectTo: new URL(import.meta.env.BASE_URL, window.location.origin).toString(),
            shouldCreateUser: true,
          },
        });
        if (error) throw error;
        setEmail(address);
        setPhase('linkSent');
      } catch (e) {
        setMessage(friendly(e));
      }
    },
    [connect],
  );

  const resetLink = useCallback(() => {
    setMessage(null);
    setPhase('signedOut');
  }, []);

  const signOut = useCallback(async () => {
    try {
      const sb = await getClient();
      await sb.auth.signOut({ scope: 'local' });
    } finally {
      lastSyncedRef.current = null;
      setUserId(null);
      setSync('idle');
      setLastSynced(null);
      setPhase('signedOut');
    }
  }, []);

  const deleteAccount = useCallback(async () => {
    try {
      const sb = await getClient();
      const { error } = await sb.rpc('delete_my_account');
      if (error) throw error;
      await signOut();
      setMessage('Your account and synced progress are deleted. Progress on this device stays.');
    } catch (e) {
      setMessage(friendly(e));
    }
  }, [signOut]);

  const syncNow = useCallback(() => {
    if (userId) runSync(userId);
  }, [userId, runSync]);

  return {
    phase,
    email,
    sync,
    lastSynced,
    message,
    sendLink,
    resetLink,
    signOut,
    deleteAccount,
    syncNow,
  };
}
