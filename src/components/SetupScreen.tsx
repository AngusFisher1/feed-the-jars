import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { DEFAULT_SETUP } from '../logic/config';
import type { Setup } from '../logic/config';
import { centsToInput, formatCents, parseDollars } from '../logic/money';

interface Props {
  initial: Setup;
  hasChips: boolean;
  onSave: (setup: Setup) => void;
  onCancel?: () => void;
}

export function SetupScreen({ initial, hasChips, onSave, onCancel }: Props) {
  const id = useId();
  const [nameA, setNameA] = useState(initial.partnerAName);
  const [nameB, setNameB] = useState(initial.partnerBName);
  const [a, setA] = useState(centsToInput(initial.amounts.partnerA));
  const [b, setB] = useState(centsToInput(initial.amounts.partnerB));
  const [household, setHousehold] = useState(centsToInput(initial.amounts.household));
  const [bonus, setBonus] = useState(centsToInput(initial.amounts.bonus));
  const [linkHousehold, setLinkHousehold] = useState(
    initial.amounts.household === initial.amounts.partnerA + initial.amounts.partnerB,
  );
  const [linkBonus, setLinkBonus] = useState(initial.amounts.bonus === initial.amounts.household);

  const pa = parseDollars(a);
  const pb = parseDollars(b);
  const ph = linkHousehold
    ? pa !== null && pb !== null
      ? pa + pb
      : null
    : parseDollars(household);
  const pbonus = linkBonus ? ph : parseDollars(bonus);
  const valid = pa !== null && pb !== null && ph !== null && pbonus !== null;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    onSave({
      partnerAName: nameA.trim().slice(0, 24) || 'Partner A',
      partnerBName: nameB.trim().slice(0, 24) || 'Partner B',
      amounts: { partnerA: pa, partnerB: pb, household: ph, bonus: pbonus },
    });
  }

  function useSamples() {
    onSave(structuredClone(DEFAULT_SETUP));
  }

  const err = (v: number | null) =>
    v === null ? 'Enter a dollar amount like 4800 or 4,800.50' : undefined;

  return (
    <main className="setup">
      <form className="setup-card" onSubmit={submit} noValidate>
        <h1 className="title">Feed the Jars</h1>
        <p className="lede">
          Set up your piles of take-home pay. The numbers below are samples. Your amounts stay on
          this device unless you sign in to share them with your household. No analytics.
        </p>
        {!onCancel && (
          <p className="note">
            Joining a partner who already set this up? Choose “Play with sample numbers”, then
            Settings → Account. Their numbers replace the samples once you join.
          </p>
        )}

        <fieldset>
          <legend>Partners</legend>
          <div className="field-row">
            <label htmlFor={`${id}-na`}>Partner A name</label>
            <input
              id={`${id}-na`}
              value={nameA}
              maxLength={24}
              onChange={(e) => setNameA(e.target.value)}
            />
          </div>
          <div className="field-row">
            <label htmlFor={`${id}-a`}>Partner A take-home</label>
            <MoneyInput id={`${id}-a`} value={a} onChange={setA} error={err(pa)} />
          </div>
          <div className="field-row">
            <label htmlFor={`${id}-nb`}>Partner B name</label>
            <input
              id={`${id}-nb`}
              value={nameB}
              maxLength={24}
              onChange={(e) => setNameB(e.target.value)}
            />
          </div>
          <div className="field-row">
            <label htmlFor={`${id}-b`}>Partner B take-home</label>
            <MoneyInput id={`${id}-b`} value={b} onChange={setB} error={err(pb)} />
          </div>
        </fieldset>

        <fieldset>
          <legend>Shared piles</legend>
          <div className="field-row">
            <label htmlFor={`${id}-h`}>Household</label>
            {linkHousehold ? (
              <output id={`${id}-h`} className="computed">
                {ph === null ? '...' : formatCents(ph)}
              </output>
            ) : (
              <MoneyInput
                id={`${id}-h`}
                value={household}
                onChange={setHousehold}
                error={err(ph)}
              />
            )}
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={linkHousehold}
              onChange={(e) => {
                setLinkHousehold(e.target.checked);
                if (!e.target.checked && ph !== null) setHousehold(centsToInput(ph));
              }}
            />
            Household = Partner A + Partner B
          </label>
          <div className="field-row">
            <label htmlFor={`${id}-bo`}>Bonus checks</label>
            {linkBonus ? (
              <output id={`${id}-bo`} className="computed">
                {pbonus === null ? '...' : formatCents(pbonus)}
              </output>
            ) : (
              <MoneyInput id={`${id}-bo`} value={bonus} onChange={setBonus} error={err(pbonus)} />
            )}
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={linkBonus}
              onChange={(e) => {
                setLinkBonus(e.target.checked);
                if (!e.target.checked && pbonus !== null) setBonus(centsToInput(pbonus));
              }}
            />
            Bonus checks = Household
          </label>
        </fieldset>

        {hasChips && (
          <p className="note">
            Chips already in jars stay put. Use “Dump the jars” to start a tab over.
          </p>
        )}

        <div className="setup-actions">
          <button type="submit" className="btn btn-primary" disabled={!valid}>
            Let's play
          </button>
          {onCancel ? (
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              Cancel
            </button>
          ) : (
            <button type="button" className="btn btn-ghost" onClick={useSamples}>
              Play with sample numbers
            </button>
          )}
        </div>
      </form>
    </main>
  );
}

function MoneyInput({
  id,
  value,
  onChange,
  error,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  return (
    <span className="money-input">
      <span aria-hidden="true">$</span>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && (
        <span id={`${id}-err`} className="field-error">
          {error}
        </span>
      )}
    </span>
  );
}
