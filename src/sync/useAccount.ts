import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import type { Activity } from '../logic/activity';
import type { Update } from '../hooks/useSavedState';
import { parseShared } from '../logic/storage';
import type { SavedData } from '../logic/storage';
import {
  authRedirectError,
  cleanAuthParams,
  getClient,
  hasStoredSession,
  isAuthRedirect,
  pendingEmail,
  setPendingEmail,
} from './client';
import { applyShared, mergeShared, sameShared, sharedOf } from './shared';

export type AccountPhase = 'checking' | 'signedOut' | 'linkSent' | 'signedIn';
export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

export interface Household {
  id: string;
  others: { id: string; email: string | null }[];
  invite: { code: string; expires: Date } | null;
}

export interface Account {
  phase: AccountPhase;
  email: string | null;
  sync: SyncStatus;
  lastSynced: Date | null;
  message: string | null;
  household: Household | null;
  /** Changes other people just made, for a brief notice. Cleared after a few seconds. */
  incoming: Activity[];
  sendLink: (email: string) => Promise<void>;
  /** Finish signing in with the code from the email. Works in any browser or installed app. */
  verifyCode: (code: string) => Promise<void>;
  resetLink: () => void;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  syncNow: () => void;
  createInvite: () => Promise<void>;
  joinHousehold: (code: string) => Promise<boolean>;
  leaveHousehold: () => Promise<void>;
}

const SYNC_DELAY_MS = 1500;
const MAX_ATTEMPTS = 4;

function friendly(e: unknown): string {
  const msg = e instanceof Error ? e.message : String((e as { message?: unknown })?.message ?? e);
  if (/rate limit/i.test(msg))
    return 'Too many sign-in emails just now. Try again in a little while.';
  if (/token has expired or is invalid/i.test(msg))
    return "That code didn't work. Check it, or send a new one.";
  if (/fetch|network|offline/i.test(msg))
    return "Couldn't reach the server. Your numbers are safe on this device.";
  return msg || 'Something went wrong.';
}

interface HouseholdRow {
  id: string;
  data: unknown;
  revision: number;
  invite_code: string | null;
  invite_expires_at: string | null;
  household_members: { user_id: string; email: string | null }[];
}

/**
 * Optional account. Signing in puts you in a household: one shared budget that everyone in it
 * sees and edits with their own login. This device's localStorage stays the source of truth
 * for the game, which never waits on the network; sync merges with the household moments
 * after each change, and live updates bring in the other person's edits.
 */
export function useAccount(data: SavedData, update: Update, latest: () => SavedData): Account {
  const [phase, setPhase] = useState<AccountPhase>(() =>
    hasStoredSession() || isAuthRedirect() ? 'checking' : pendingEmail() ? 'linkSent' : 'signedOut',
  );
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(pendingEmail);
  const [sync, setSync] = useState<SyncStatus>('idle');
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [household, setHousehold] = useState<Household | null>(null);

  const [incoming, setIncoming] = useState<Activity[]>([]);
  const incomingTimer = useRef<number | undefined>(undefined);

  const householdIdRef = useRef<string | null>(null);
  /** False until the first sync after signing in, which shouldn't wait. */
  const syncedRef = useRef(false);
  const chainRef = useRef<Promise<unknown>>(Promise.resolve());
  const connectedRef = useRef(false);

  const forgetHousehold = useCallback(() => {
    householdIdRef.current = null;
    syncedRef.current = false;
    update((d) => ({ ...d, sync: null }));
    setHousehold(null);
  }, [update]);

  /** Load the SDK once and follow the session. */
  const connect = useCallback(async () => {
    const sb = await getClient();
    if (connectedRef.current) return sb;
    connectedRef.current = true;
    sb.auth.onAuthStateChange((_event, session) => {
      // No awaiting Supabase calls in here: the SDK holds a lock during this callback.
      if (session) setPendingEmail(null);
      setUserId(session?.user.id ?? null);
      setEmail((prev) => session?.user.email ?? prev);
      setPhase((prev) => (session ? 'signedIn' : prev === 'linkSent' ? prev : 'signedOut'));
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

  /**
   * Pull, merge, apply, push. Runs one at a time; retries if someone else saved meanwhile.
   * Resolves true when the sync went through.
   */
  const runSync = useCallback(
    (uid: string): Promise<boolean> => {
      const run = chainRef.current.then(async () => {
        setSync('syncing');
        try {
          const sb = await getClient();
          let hid = householdIdRef.current;
          if (!hid) {
            const { data: id, error } = await sb.rpc('ensure_household');
            if (error) throw error;
            hid = id as string;
            householdIdRef.current = hid;
          }

          for (let attempt = 1; ; attempt++) {
            const { data: row, error } = await sb
              .from('households')
              .select(
                'id, data, revision, invite_code, invite_expires_at, household_members(user_id, email)',
              )
              .eq('id', hid)
              .maybeSingle<HouseholdRow>();
            if (error) throw error;
            if (!row) {
              // Removed from the household elsewhere: start a fresh one on the next sync.
              forgetHousehold();
              throw new Error('You are no longer in that household. Sync again to start your own.');
            }

            setHousehold({
              id: row.id,
              others: row.household_members
                .filter((m) => m.user_id !== uid)
                .map((m) => ({ id: m.user_id, email: m.email })),
              invite:
                row.invite_code && row.invite_expires_at
                  ? { code: row.invite_code, expires: new Date(row.invite_expires_at) }
                  : null,
            });

            // From here to the save there's no waiting, so nothing can change in between.
            const remote = parseShared(row.data);
            const { sync: last } = latest();
            const known = last?.userId === uid && last.householdId === hid ? last : null;
            if (remote && known?.revision !== row.revision) {
              // Someone else saved since our last sync: bring their changes in.
              const seen = new Set(latest().activity.map((a) => a.id));
              const fresh = remote.activity.filter(
                (a) => a.by !== null && a.by !== uid && !a.undone && !seen.has(a.id),
              );
              if (known && fresh.length > 0) {
                setIncoming(fresh);
                window.clearTimeout(incomingTimer.current);
                incomingTimer.current = window.setTimeout(() => setIncoming([]), 5000);
              }
              update((d) => ({
                ...applyShared(d, mergeShared(sharedOf(d), remote, known?.base ?? null)),
                sync: { userId: uid, householdId: hid!, revision: row.revision, base: remote },
              }));
            }

            // Changes made before signing in are yours too.
            if (latest().activity.some((a) => a.by === null)) {
              update((d) => ({
                ...d,
                activity: d.activity.map((a) => (a.by === null ? { ...a, by: uid } : a)),
              }));
            }
            const mine = sharedOf(latest());
            if (remote && sameShared(mine, remote)) break;
            const { data: next, error: saveError } = await sb.rpc('save_household', {
              expected_revision: row.revision,
              new_data: mine,
            });
            if (saveError) throw saveError;
            if (next != null) {
              update((d) => ({
                ...d,
                sync: { userId: uid, householdId: hid!, revision: next as number, base: mine },
              }));
              break;
            }
            // Someone saved first: merge with theirs and try again.
            if (attempt >= MAX_ATTEMPTS) throw new Error('Too many edits at once. Try again.');
          }
          setLastSynced(new Date());
          setSync('synced');
          setMessage(null);
          return true;
        } catch (e) {
          setSync('error');
          setMessage(friendly(e));
          return false;
        }
      });
      chainRef.current = run;
      return run;
    },
    [update, latest, forgetHousehold],
  );

  // Sync on sign-in, then shortly after any change to the shared numbers.
  const sharedKey = useMemo(() => JSON.stringify(sharedOf(data)), [data]);
  useEffect(() => {
    if (!userId) return;
    const { sync: last } = latest();
    if (syncedRef.current && last && sameShared(sharedOf(latest()), last.base)) return;
    const wait = syncedRef.current ? SYNC_DELAY_MS : 0;
    const t = setTimeout(() => {
      syncedRef.current = true;
      void runSync(userId);
    }, wait);
    return () => clearTimeout(t);
  }, [userId, sharedKey, runSync, latest]);

  // Coming back to the tab, or back online, picks up anything changed elsewhere.
  useEffect(() => {
    if (!userId) return;
    const onVisible = () => {
      if (document.visibilityState === 'visible') void runSync(userId);
    };
    const onOnline = () => void runSync(userId);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onOnline);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onOnline);
    };
  }, [userId, runSync]);

  // Live: when someone else in the household saves, pull it in.
  const householdId = household?.id ?? null;
  useEffect(() => {
    if (!userId || !householdId) return;
    let channel: RealtimeChannel | null = null;
    let cancelled = false;
    void getClient().then((sb) => {
      if (cancelled) return;
      channel = sb
        .channel(`household:${householdId}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'households',
            filter: `id=eq.${householdId}`,
          },
          () => void runSync(userId),
        )
        .subscribe();
    });
    return () => {
      cancelled = true;
      const c = channel;
      if (c) void getClient().then((sb) => sb.removeChannel(c));
    };
  }, [userId, householdId, runSync]);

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
        setPendingEmail(address);
        setEmail(address);
        setPhase('linkSent');
      } catch (e) {
        setMessage(friendly(e));
      }
    },
    [connect],
  );

  const verifyCode = useCallback(
    async (code: string) => {
      if (!email) return;
      setMessage(null);
      try {
        const sb = await connect();
        const { error } = await sb.auth.verifyOtp({
          email,
          token: code.replace(/\D/g, ''),
          type: 'email',
        });
        if (error) throw error;
      } catch (e) {
        setMessage(friendly(e));
      }
    },
    [connect, email],
  );

  const resetLink = useCallback(() => {
    setPendingEmail(null);
    setMessage(null);
    setPhase('signedOut');
  }, []);

  const signOut = useCallback(async () => {
    try {
      const sb = await getClient();
      await sb.auth.signOut({ scope: 'local' });
    } finally {
      // Keep the sync base: signing back in then merges anything changed in the meantime.
      householdIdRef.current = null;
      syncedRef.current = false;
      setHousehold(null);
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
      setMessage(
        'Your account is deleted. Anyone else in your household keeps it. Numbers on this device stay.',
      );
    } catch (e) {
      setMessage(friendly(e));
    }
  }, [signOut]);

  const syncNow = useCallback(() => {
    if (userId) void runSync(userId);
  }, [userId, runSync]);

  const createInvite = useCallback(async () => {
    if (!userId) return;
    setMessage(null);
    try {
      // Make sure the household exists and holds this device's numbers first.
      if (!(await runSync(userId))) return;
      const sb = await getClient();
      const { data: rows, error } = await sb.rpc('create_invite');
      if (error) throw error;
      const row = (rows as { code: string; expires_at: string }[] | null)?.[0];
      if (!row) throw new Error("Couldn't make an invite code.");
      setHousehold((h) =>
        h ? { ...h, invite: { code: row.code, expires: new Date(row.expires_at) } } : h,
      );
    } catch (e) {
      setMessage(friendly(e));
    }
  }, [userId, runSync]);

  const joinHousehold = useCallback(
    async (code: string) => {
      if (!userId) return false;
      setMessage(null);
      try {
        const sb = await getClient();
        await chainRef.current; // let any sync in flight finish first
        const { data: id, error } = await sb.rpc('join_household', { invite: code });
        if (error) throw error;
        // A household this device has never synced with: its numbers win over this device's.
        update((d) => ({ ...d, sync: null }));
        householdIdRef.current = id as string;
        if (await runSync(userId)) {
          setMessage("You're in. You now see the same numbers as the rest of your household.");
        }
        return true;
      } catch (e) {
        setMessage(friendly(e));
        return false;
      }
    },
    [userId, runSync, update],
  );

  const leaveHousehold = useCallback(async () => {
    if (!userId) return;
    setMessage(null);
    try {
      const sb = await getClient();
      await chainRef.current;
      const { error } = await sb.rpc('leave_household');
      if (error) throw error;
      forgetHousehold();
      // Starts a household of your own from this device's numbers.
      if (await runSync(userId)) {
        setMessage('You left the household. Your own copy of the numbers stays on this device.');
      }
    } catch (e) {
      setMessage(friendly(e));
    }
  }, [userId, runSync, forgetHousehold]);

  return {
    phase,
    email,
    sync,
    lastSynced,
    message,
    household,
    incoming,
    sendLink,
    verifyCode,
    resetLink,
    signOut,
    deleteAccount,
    syncNow,
    createInvite,
    joinHousehold,
    leaveHousehold,
  };
}
