import { useId, useState } from 'react';
import { IOS_APP, copyText } from '../ios/app';
import type { Account, Household } from '../sync/useAccount';

function syncLine(a: Account): string {
  if (a.sync === 'syncing') return 'Syncing…';
  if (a.sync === 'error') return "Couldn't sync. Your numbers are safe on this device.";
  if (a.lastSynced) {
    const time = a.lastSynced.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return `Synced at ${time}.`;
  }
  return 'Ready to sync.';
}

function sharedWith(h: Household | null): string {
  if (!h) return 'Setting up your household…';
  if (h.others.length === 0) return 'Your household is just you so far.';
  return `Shared with ${h.others.map((o) => o.email ?? 'someone').join(', ')}.`;
}

type Confirm = null | 'leave' | 'delete';

/** Optional sign-in and household sharing, inside Settings. The game never requires it. */
export function AccountSection({ account: a }: { account: Account }) {
  const emailId = useId();
  const codeId = useId();
  const [address, setAddress] = useState('');
  const [code, setCode] = useState('');
  const [otp, setOtp] = useState('');
  const otpId = useId();
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [copied, setCopied] = useState(false);

  const run = (p: Promise<unknown>) => {
    setBusy(true);
    void p.finally(() => setBusy(false));
  };

  const h = a.household;

  return (
    <section className="settings-row account" aria-labelledby={`${emailId}-title`}>
      <h3 id={`${emailId}-title`} className="settings-label">
        Account (optional)
      </h3>

      {a.phase === 'checking' && <p className="note">Checking sign-in…</p>}

      {a.phase === 'signedOut' && (
        <>
          <p className="note">
            Sign in to share this budget with your household. Each of you signs in with your own
            email and sees the same numbers. Without an account, everything stays on this device.
          </p>
          <form
            className="account-form"
            onSubmit={(e) => {
              e.preventDefault();
              run(a.sendLink(address.trim()));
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
            <button type="submit" className="btn btn-ghost" disabled={busy}>
              {busy ? 'Sending…' : 'Email me a sign-in code'}
            </button>
          </form>
        </>
      )}

      {a.phase === 'linkSent' && (
        <>
          <p className="note">
            We emailed <strong>{a.email}</strong>. Type the code from that email here.
            {!IOS_APP && ' If it only has a link, open the link in this same browser.'}
          </p>
          <form
            className="account-form"
            onSubmit={(e) => {
              e.preventDefault();
              run(a.verifyCode(otp).then(() => setOtp('')));
            }}
          >
            <label htmlFor={otpId} className="visually-hidden">
              Sign-in code
            </label>
            <input
              id={otpId}
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9 ]{6,12}"
              title="The numbers from the email"
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <button type="submit" className="btn btn-ghost" disabled={busy}>
              {busy ? 'Checking…' : 'Sign in'}
            </button>
          </form>
          <div className="settings-actions">
            <button
              type="button"
              className="btn btn-quiet"
              disabled={busy}
              onClick={() => a.email && run(a.sendLink(a.email))}
            >
              Send a new code
            </button>
            <button type="button" className="btn btn-quiet" onClick={a.resetLink}>
              Use a different email
            </button>
          </div>
        </>
      )}

      {a.phase === 'signedIn' && (
        <>
          <p className="note">
            Signed in as <strong>{a.email}</strong>. {sharedWith(h)} Pay amounts, jars and badges
            sync automatically. {syncLine(a)}
          </p>

          {h && (
            <div className="household">
              <h4 className="household-label">Invite someone</h4>
              {h.invite ? (
                <>
                  <p className="note">
                    Give them this code. They sign in with their own email, then enter it here. It
                    works once, until{' '}
                    {h.invite.expires.toLocaleDateString([], { month: 'short', day: 'numeric' })}.
                  </p>
                  <div className="invite-row">
                    <output className="invite-code" aria-label="Invite code">
                      {h.invite.code}
                    </output>
                    <button
                      type="button"
                      className="btn btn-quiet"
                      onClick={() => {
                        void copyText(h.invite!.code).then(
                          () => {
                            setCopied(true);
                            setTimeout(() => setCopied(false), 2000);
                          },
                          () => undefined,
                        );
                      }}
                    >
                      {copied ? 'Copied' : 'Copy code'}
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={busy}
                  onClick={() => run(a.createInvite())}
                >
                  Make an invite code
                </button>
              )}

              <h4 className="household-label">Join someone’s household</h4>
              <p className="note">
                Their numbers replace the ones on this device. Your badges come with you.
              </p>
              <form
                className="account-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  run(a.joinHousehold(code.trim()).then((ok) => ok && setCode('')));
                }}
              >
                <label htmlFor={codeId} className="visually-hidden">
                  Invite code
                </label>
                <input
                  id={codeId}
                  required
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder="ABCD-1234-EF56"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
                <button type="submit" className="btn btn-ghost" disabled={busy}>
                  Join
                </button>
              </form>
            </div>
          )}

          {confirm ? (
            <div
              className="account-confirm"
              role="group"
              aria-label={confirm === 'leave' ? 'Confirm leaving' : 'Confirm account deletion'}
            >
              <p className="note">
                {confirm === 'leave'
                  ? 'Leave this household? You keep a copy of the numbers on this device as your own household. The others keep theirs.'
                  : "Delete your account? This can't be undone. Anyone else in your household keeps the shared numbers. Numbers on this device stay."}
              </p>
              <div className="settings-actions">
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    const which = confirm;
                    setConfirm(null);
                    run(which === 'leave' ? a.leaveHousehold() : a.deleteAccount());
                  }}
                >
                  {confirm === 'leave' ? 'Leave household' : 'Delete account'}
                </button>
                <button type="button" className="btn btn-quiet" onClick={() => setConfirm(null)}>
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
              {h && h.others.length > 0 && (
                <button type="button" className="btn btn-quiet" onClick={() => setConfirm('leave')}>
                  Leave household
                </button>
              )}
              <button type="button" className="btn btn-quiet" onClick={() => void a.signOut()}>
                Sign out
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => setConfirm('delete')}>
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
