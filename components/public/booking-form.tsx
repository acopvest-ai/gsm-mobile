"use client";

/**
 * Booking form. Posts with a server action, shows the saved request,
 * and keeps field errors on :user-invalid rather than :invalid.
 */
import { useEffect, useId, useRef, useState } from "react";
import { useActionState } from "react";
import { submitRepairRequest, type BookingState } from "@/app/contact/actions";
import { bindFieldValidity } from "@/components/public/field-validity";
import type { RepairRequest } from "@/lib/catalog";
import { IconCheck } from "@/components/icons";

const INTERVALS = [
  { value: "Luni–vineri, 9–12", label: "Luni–vineri, dimineața (9–12)" },
  { value: "Luni–vineri, 12–15", label: "Luni–vineri, la prânz (12–15)" },
  { value: "Luni–vineri, 15–18", label: "Luni–vineri, după-amiaza (15–18)" },
  { value: "Sâmbătă, 10–14", label: "Sâmbătă (10–14)" },
] as const;

const INITIAL: BookingState = { status: "idle" };

const when = new Intl.DateTimeFormat("ro-RO", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Bucharest",
});

type BookingFormProps = {
  defaultModel?: string;
  defaultDefect?: string;
};

function formatWhen(createdAt: string): string {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return createdAt;
  return when.format(date);
}

function Receipt({
  request,
  onAgain,
}: {
  request: RepairRequest;
  onAgain: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="receipt-block glass glass--strong" aria-labelledby="confirmare-titlu">
      <span className="receipt-block__seal" aria-hidden="true">
        <IconCheck />
      </span>
      <h2 id="confirmare-titlu" className="t-h2" tabIndex={-1} ref={headingRef}>
        Am notat cererea
      </h2>
      <p>
        Nu pleacă niciun email. Te contactăm la telefon, în intervalul ales.
      </p>
      <dl className="receipt">
        <div>
          <dt>Număr</dt>
          <dd>{request.id}</dd>
        </div>
        <div>
          <dt>Data</dt>
          <dd>{formatWhen(request.createdAt)}</dd>
        </div>
        <div>
          <dt>Nume</dt>
          <dd>{request.name}</dd>
        </div>
        <div>
          <dt>Telefon</dt>
          <dd>{request.phone}</dd>
        </div>
        <div>
          <dt>Model</dt>
          <dd>{request.model}</dd>
        </div>
        <div>
          <dt>Defect</dt>
          <dd>{request.defect}</dd>
        </div>
        <div>
          <dt>Interval</dt>
          <dd>{request.interval}</dd>
        </div>
        {request.message ? (
          <div>
            <dt>Mesaj</dt>
            <dd>{request.message}</dd>
          </div>
        ) : null}
      </dl>
      <button className="button button--quiet" type="button" onClick={onAgain}>
        Altă cerere
      </button>
    </section>
  );
}

export function BookingForm({
  defaultModel = "",
  defaultDefect = "",
}: BookingFormProps) {
  const baseId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const [state, formAction, pending] = useActionState(submitRepairRequest, INITIAL);
  const [dismissedId, setDismissedId] = useState<string | null>(null);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    return bindFieldValidity(form);
  }, [dismissedId, state.status]);

  useEffect(() => {
    if (state.status === "error") errorRef.current?.focus();
  }, [state]);

  if (state.status === "saved" && dismissedId !== state.request.id) {
    return (
      <Receipt
        request={state.request}
        onAgain={() => setDismissedId(state.request.id)}
      />
    );
  }

  return (
    <form
      ref={formRef}
      className="booking glass glass--strong"
      action={formAction}
      aria-labelledby="rezervare-titlu"
      aria-busy={pending}
    >
      <h2 id="rezervare-titlu" className="t-h2">Rezervă</h2>
      <p className="hint">
        Numele, telefonul, modelul, defectul și intervalul sunt obligatorii.
        Nu încasăm online.
      </p>

      <div className="honeypot" aria-hidden="true">
        <label htmlFor={`${baseId}-company`}>Companie</label>
        <input
          id={`${baseId}-company`}
          name="hp_field"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      {state.status === "error" ? (
        <p className="form-alert" role="alert" tabIndex={-1} ref={errorRef}>
          {state.message}
        </p>
      ) : null}

      <div className="field">
        <label htmlFor={`${baseId}-nume`}>
          Nume <span aria-hidden="true">*</span>
        </label>
        <p id={`${baseId}-nume-hint`} className="hint">
          Cel puțin 2 caractere.
        </p>
        <input
          id={`${baseId}-nume`}
          name="nume"
          type="text"
          autoComplete="name"
          enterKeyHint="next"
          required
          minLength={2}
          maxLength={80}
          aria-invalid="false"
          aria-describedby={`${baseId}-nume-hint`}
          data-error={`${baseId}-nume-error`}
        />
        <p id={`${baseId}-nume-error`} className="field-error">
          Eroare: scrie numele, cel puțin 2 caractere.
        </p>
      </div>

      <div className="field">
        <label htmlFor={`${baseId}-telefon`}>
          Telefon <span aria-hidden="true">*</span>
        </label>
        <p id={`${baseId}-telefon-hint`} className="hint">
          8–15 cifre. Poți adăuga spații sau prefix +.
        </p>
        <input
          id={`${baseId}-telefon`}
          name="telefon"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          enterKeyHint="next"
          required
          minLength={8}
          maxLength={24}
          pattern={"\\+?[0-9][0-9\\s().\\-]*"}
          title="8–15 cifre. Poți folosi spații, paranteze sau +."
          aria-invalid="false"
          aria-describedby={`${baseId}-telefon-hint`}
          data-error={`${baseId}-telefon-error`}
        />
        <p id={`${baseId}-telefon-error`} className="field-error">
          Eroare: scrie un telefon cu 8–15 cifre. Poți folosi spații sau +.
        </p>
      </div>

      <div className="field">
        <label htmlFor={`${baseId}-model`}>
          Model <span aria-hidden="true">*</span>
        </label>
        <p id={`${baseId}-model-hint`} className="hint">
          Modelul telefonului sau accesoriul rezervat.
        </p>
        <input
          id={`${baseId}-model`}
          name="model"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="next"
          required
          minLength={1}
          maxLength={120}
          defaultValue={defaultModel}
          aria-invalid="false"
          aria-describedby={`${baseId}-model-hint`}
          data-error={`${baseId}-model-error`}
        />
        <p id={`${baseId}-model-error`} className="field-error">
          Eroare: scrie modelul.
        </p>
      </div>

      <div className="field">
        <label htmlFor={`${baseId}-defect`}>
          Defect <span aria-hidden="true">*</span>
        </label>
        <p id={`${baseId}-defect-hint`} className="hint">
          Ce s-a întâmplat, pe scurt. Cel puțin 2 caractere.
        </p>
        <textarea
          id={`${baseId}-defect`}
          name="defect"
          rows={4}
          enterKeyHint="next"
          required
          minLength={2}
          maxLength={300}
          defaultValue={defaultDefect}
          aria-invalid="false"
          aria-describedby={`${baseId}-defect-hint`}
          data-error={`${baseId}-defect-error`}
        />
        <p id={`${baseId}-defect-error`} className="field-error">
          Eroare: spune defectul, cel puțin 2 caractere.
        </p>
      </div>

      <fieldset className="choice">
        <legend>
          Interval orar <span aria-hidden="true">*</span>
        </legend>
        <p id={`${baseId}-interval-hint`} className="hint">
          Alege când poți aduce telefonul.
        </p>
        {INTERVALS.map((interval, index) => {
          const id = `${baseId}-interval-${index}`;
          return (
            <div className="choice__option" key={interval.value}>
              <input
                id={id}
                type="radio"
                name="interval"
                value={interval.value}
                required
                aria-describedby={`${baseId}-interval-hint`}
                data-error={`${baseId}-interval-error`}
              />
              <label htmlFor={id}>{interval.label}</label>
            </div>
          );
        })}
        <p id={`${baseId}-interval-error`} className="field-error">
          Eroare: alege un interval orar.
        </p>
      </fieldset>

      <div className="field">
        <label htmlFor={`${baseId}-mesaj`}>Mesaj</label>
        <p id={`${baseId}-mesaj-hint`} className="hint">
          Opțional. Cel mult 1000 de caractere.
        </p>
        <textarea
          id={`${baseId}-mesaj`}
          name="mesaj"
          rows={3}
          enterKeyHint="send"
          maxLength={1000}
          aria-invalid="false"
          aria-describedby={`${baseId}-mesaj-hint`}
          data-error={`${baseId}-mesaj-error`}
        />
        <p id={`${baseId}-mesaj-error`} className="field-error">
          Eroare: mesajul poate avea cel mult 1000 de caractere.
        </p>
      </div>

      <p className="visually-hidden" data-announcer="" aria-live="polite" />
      <p className="visually-hidden" aria-live="polite">
        {pending ? "Se trimite rezervarea." : ""}
      </p>
      <button className="button" type="submit" disabled={pending}>
        {pending ? "Se trimite…" : "Trimite rezervarea"}
      </button>
    </form>
  );
}
