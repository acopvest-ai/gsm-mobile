"use client";

/**
 * "What happened?" Pick a symptom, get the repair it usually needs and a
 * direct way forward: find the model for the price, or book with the symptom
 * already written in. Plain radios, so it works with keyboard and screen readers.
 */
import Link from "next/link";
import { useId, useState } from "react";
import { bookingHref } from "@/components/public/booking-href";
import {
  IconArrow,
  IconBackGlass,
  IconBattery,
  IconCamera,
  IconDiagnostic,
  IconDisplay,
  IconPort,
  IconSpeaker,
  IconWater,
} from "@/components/icons";

const SYMPTOMS = [
  {
    id: "ecran",
    label: "Ecran spart",
    Icon: IconDisplay,
    repair: "Display",
    text: "Fisurile, liniile sau atingerea care nu răspunde se rezolvă cu un display nou, montat și testat.",
  },
  {
    id: "baterie",
    label: "Se descarcă repede",
    Icon: IconBattery,
    repair: "Baterie",
    text: "O baterie obosită ține puțin și poate opri telefonul la rece. O schimbăm și verificăm încărcarea după montaj.",
  },
  {
    id: "incarcare",
    label: "Nu încarcă",
    Icon: IconPort,
    repair: "Port încărcare",
    text: "De multe ori e doar portul: scame sau contacte uzate. Îl curățăm sau îl schimbăm.",
  },
  {
    id: "camera",
    label: "Poze neclare",
    Icon: IconCamera,
    repair: "Cameră spate",
    text: "Lentila zgâriată sau modulul care nu mai focalizează se schimbă ca piesă întreagă.",
  },
  {
    id: "spate",
    label: "Spate spart",
    Icon: IconBackGlass,
    repair: "Sticlă spate",
    text: "Înlocuim doar sticla din spate. Display-ul și restul rămân neatinse.",
  },
  {
    id: "apa",
    label: "A căzut în apă",
    Icon: IconWater,
    repair: "Diagnostic",
    text: "Nu-l încărca. Adu-l cât mai repede la diagnostic: vedem ce se poate salva înainte de orice preț.",
  },
  {
    id: "sunet",
    label: "Nu se aude",
    Icon: IconSpeaker,
    repair: "Diagnostic",
    text: "Poate fi difuzorul, microfonul sau un software. Diagnosticul spune exact și se scade din reparație.",
  },
  {
    id: "altceva",
    label: "Altceva",
    Icon: IconDiagnostic,
    repair: "Diagnostic",
    text: "Spune-ne pe scurt ce face. Îl verificăm în atelier și primești prețul înainte de reparație.",
  },
] as const;

export function SymptomPicker() {
  const baseId = useId();
  const [picked, setPicked] = useState<(typeof SYMPTOMS)[number]["id"]>("ecran");
  const current = SYMPTOMS.find((item) => item.id === picked) ?? SYMPTOMS[0];

  return (
    <div className="picker glass" data-reveal>
      <fieldset className="picker__chips" aria-describedby={`${baseId}-answer`}>
        <legend className="t-label" style={{ inlineSize: "100%", marginBlockEnd: "0.75rem" }}>
          Ce face telefonul?
        </legend>
        {SYMPTOMS.map((item) => {
          const id = `${baseId}-${item.id}`;
          return (
            <div className="picker__chip" key={item.id}>
              <input
                id={id}
                type="radio"
                name={`${baseId}-symptom`}
                value={item.id}
                checked={picked === item.id}
                onChange={() => setPicked(item.id)}
              />
              <label htmlFor={id}>
                <item.Icon />
                {item.label}
              </label>
            </div>
          );
        })}
      </fieldset>
      <div className="picker__answer" id={`${baseId}-answer`} aria-live="polite">
        <p className="t-label">Reparația potrivită</p>
        <p key={current.id} className="t-h2 picker__repair" style={{ color: "#fff" }}>
          {current.repair}
        </p>
        <p>{current.text}</p>
        <div className="action-row" style={{ marginBlockStart: "auto" }}>
          <Link className="button button--quiet" href="/modele">
            Alege modelul
            <IconArrow />
          </Link>
          <Link
            className="text-link"
            style={{ color: "#fff" }}
            href={bookingHref("", `${current.label}. ${current.repair}`)}
          >
            Rezervă direct
          </Link>
        </div>
      </div>
    </div>
  );
}
