'use client';

import { useState, type InputHTMLAttributes } from 'react';
import { messages } from '@/i18n/messages';
import type { TimeDay } from '@/lib/request-view';

// The controls of the request form. Each keeps its own error: it starts as the server's, so it shows without
// JavaScript, and with JavaScript it is rechecked once the guest has moved on, with a tick inside a field that
// passes (form-validation-timing, form-field-states).

/** An error in three signals, not colour alone: a mark, the word "Error" for screen readers, and a sentence. */
function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p id={id} className="error">
      <span className="error-mark" aria-hidden="true">
        !
      </span>
      <span className="visually-hidden">{messages.request.errorPrefix} </span>
      {message}
    </p>
  );
}

const describedBy = (...ids: (string | false)[]): string | undefined =>
  ids.filter(Boolean).join(' ') || undefined;

interface TextFieldProps extends Pick<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'autoComplete' | 'inputMode' | 'maxLength' | 'defaultValue'
> {
  readonly name: string;
  readonly label: string;
  readonly hint: string;
  readonly serverError: string | undefined;
  /** The shared schema's verdict on a value: a message, or null when it will be accepted. */
  readonly check: (value: string) => Promise<string | null>;
}

export function TextField({ name, label, hint, serverError, check, ...input }: TextFieldProps) {
  const [error, setError] = useState(serverError ?? null);
  const [passed, setPassed] = useState(false);
  const hintId = `${name}-hint`;
  const errorId = `${name}-error`;

  const recheck = (field: HTMLInputElement) => {
    const { value } = field;
    check(value).then(
      (message) => {
        // A later keystroke wins over an answer about an earlier value.
        if (field.value !== value) return;
        setError(message);
        setPassed(message === null);
      },
      // The rules could not be fetched: say nothing, and let the server decide when the form is sent.
      () => undefined,
    );
  };

  return (
    <div className={error ? 'field has-error' : 'field'}>
      <label htmlFor={name}>{label}</label>
      <p id={hintId} className="hint">
        {hint}
      </p>
      {error ? <FieldError id={errorId} message={error} /> : null}
      <div className="control">
        <input
          {...input}
          id={name}
          name={name}
          required
          aria-describedby={describedBy(hintId, error !== null && errorId)}
          aria-invalid={error ? true : undefined}
          // An empty field is left alone until the form is sent: nobody is told off for tabbing past.
          onBlur={(event) => {
            if (event.currentTarget.value.trim() !== '') recheck(event.currentTarget);
            else setPassed(false);
          }}
          // Once something is wrong, the message goes as soon as it is put right. A passed field being
          // edited loses its tick until it is checked again.
          onChange={(event) => {
            if (error !== null) recheck(event.currentTarget);
            else setPassed(false);
          }}
        />
        {/* For the eye only: a screen reader hears when something is wrong, not when it is not. */}
        {passed && error === null ? (
          <span className="field-ok" aria-hidden="true">
            ✓
          </span>
        ) : null}
      </div>
    </div>
  );
}

interface TimeSelectProps {
  readonly id: string;
  readonly label: string;
  /** The words of the empty choice. */
  readonly emptyLabel: string;
  readonly days: readonly TimeDay[];
  readonly required?: boolean;
  readonly defaultValue: string;
  readonly serverError: string | undefined;
}

/** A native select: it keeps the order of preference, works without JavaScript and opens as the phone's picker. */
export function TimeSelect({
  id,
  label,
  emptyLabel,
  days,
  required = false,
  defaultValue,
  serverError,
}: TimeSelectProps) {
  const [error, setError] = useState(serverError ?? null);
  const errorId = `${id}-error`;

  return (
    <div className={error ? 'field has-error' : 'field'}>
      <label htmlFor={id}>{label}</label>
      {error ? <FieldError id={errorId} message={error} /> : null}
      <select
        id={id}
        name="start"
        required={required}
        defaultValue={defaultValue}
        aria-describedby={describedBy(error !== null && errorId)}
        aria-invalid={error ? true : undefined}
        onChange={() => setError(null)}
      >
        <option value="">{emptyLabel}</option>
        {days.map((day) => (
          <optgroup key={day.label} label={day.label}>
            {day.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}
