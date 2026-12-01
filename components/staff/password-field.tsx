"use client";

/**
 * Password field with a show/hide control.
 * The surrounding form still posts without this script; the input starts hidden.
 */
import { useState } from "react";

export function PasswordField({
  invalid,
  errorId,
}: {
  invalid: boolean;
  errorId?: string;
}) {
  const [visible, setVisible] = useState(false);
  const describedBy = ["password-hint", invalid && errorId ? errorId : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="staff-password">
      <label className="staff-password__label" htmlFor="password">
        Parolă <span aria-hidden="true">*</span>
      </label>
      <p id="password-hint" className="staff-hint">
        Câmp obligatoriu.
      </p>
      <input
        id="password"
        className="staff-password__input"
        name="password"
        type={visible ? "text" : "password"}
        autoComplete="current-password"
        required
        autoFocus
        enterKeyHint="done"
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
      />
      <p id="password-client-error" className="staff-error">
        Eroare: introdu parola.
      </p>
      <button
        type="button"
        className="staff-password__toggle"
        aria-pressed={visible}
        aria-describedby="password-toggle-warning"
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? "Ascunde" : "Arată"}
      </button>
      <span id="password-toggle-warning" className="staff-sr">
        Parola va fi vizibilă pe ecran.
      </span>
    </div>
  );
}
