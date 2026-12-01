/**
 * Login form. The server action posts the password; it is not kept in the URL.
 * React sets method itself when action is a function, so method is omitted.
 */
import { login } from "@/app/gestiune/actions";

import { PasswordField } from "./password-field";
import { SubmitButton } from "./submit-button";

export function LoginForm({ message }: { message: string | null }) {
  return (
    <form className="staff-login" action={login} aria-labelledby="login-title" autoComplete="on">
      <h1 id="login-title">Intră în gestiune</h1>
      <p className="staff-hint">Doar pentru atelier.</p>
      <PasswordField invalid={message !== null} errorId={message ? "login-error" : undefined} />
      {message ? (
        <p id="login-error" className="staff-alert" role="alert">
          {message}
        </p>
      ) : null}
      <SubmitButton pendingLabel="Se verifică…">Intră</SubmitButton>
    </form>
  );
}
