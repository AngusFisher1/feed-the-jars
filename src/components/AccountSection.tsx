import { useId, useState } from 'react';
import type { Account } from '../sync/useAccount';

function syncLine(a: Account): string {
  if (a.sync === 'syncing') return 'Syncing…';
  if (a.sync === 'error') return "Couldn't sync. Your progress is safe on this device.";
  if (a.lastSynced) {
    const time = a.lastSynced.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return `Synced at ${time}.`;
  }
  return 'Ready to sync.';
}

/** Optional sign-in, inside Settings. The game never requires it. */
export function AccountSection({ account: a }: { account: Account }) {
  const emailId = useId();
  const [address, setAddress] = useState('');
  const [sending, setSending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <section className="settings-row account" aria-labelledby={`${emailId}-title`}>
      <h3 id={`${emailId}-title`} className="settings-label">
        Account (optional)
      </h3>

      {a.phase === 'checking' && <p className="note">Checking sign-in…</p>}

      {a.phase === 'signedOut' && (
        <>
          <p className="note">
            Sign in to keep your badges and paycheck streak on every device. Pay amounts never leave
            this one.
          </p>
          <form
            className="account-form"
            onSubmit={(e) => {
              e.preventDefault();
              setSending(true);
              void a.sendLink(address.trim()).finally(() => setSending(false));
            }}
          >
            <label htmlFor={emailId} className="visually-hidden">
              Email
            </label>
            <input
              id={emailId}
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <button type="submit" className="btn btn-ghost" disabled={sending}>
              {sending ? 'Sending…' : 'Email me a sign-in link'}
            </button>
          </form>
        </>
      )}

      {a.phase === 'linkSent' && (
        <>
          <p className="note">
            Check <strong>{a.email}</strong> for a sign-in link and open it in this browser. No
            password needed.
          </p>
          <button type="button" className="btn btn-quiet" onClick={a.resetLink}>
            Use a different email
          </button>
        </>
      )}

      {a.phase === 'signedIn' && (
        <>
          <p className="note">
            Signed in as <strong>{a.email}</strong>. Badges, check-ins and your payday sync
            automatically. {syncLine(a)}
          </p>
          {confirmDelete ? (
            <div className="account-confirm" role="group" aria-label="Confirm account deletion">
              <p className="note">
                Delete your account and the progress synced to it? This can't be undone. Progress on
                this device stays.
              </p>
              <div className="settings-actions">
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    setConfirmDelete(false);
                    void a.deleteAccount();
                  }}
                >
                  Delete account
                </button>
                <button
                  type="button"
                  className="btn btn-quiet"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="settings-actions">
              <button
                type="button"
                className="btn btn-quiet"
                onClick={a.syncNow}
                disabled={a.sync === 'syncing'}
              >
                Sync now
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => void a.signOut()}>
                Sign out
              </button>
              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => setConfirmDelete(true)}
              >
                Delete my account
              </button>
            </div>
          )}
        </>
      )}

      <p className="note account-message" role="status" aria-live="polite">
        {a.message}
      </p>
    </section>
  );
}
