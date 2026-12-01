"use client";

/**
 * Submit button for a staff form.
 * It stays enabled until the browser accepts the form, then disables during the POST.
 */
import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  pendingLabel = "Se salvează…",
  className = "staff-submit staff-submit--block",
}: {
  children: string;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}
