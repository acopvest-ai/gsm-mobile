/**
 * Staff desk. The session and the catalog are read at request time, inside Suspense,
 * so shop.json and requests.json are not frozen into the build.
 */
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { logout } from "@/app/gestiune/actions";
import { hasStaffSession } from "@/lib/auth";
import { getModel, getModels, getRequests, getShop, resolveQuote, searchModels } from "@/lib/catalog";
import { SAVED_NOTICE, SAVE_NOTICES, type SaveNotice } from "@/lib/staff-notices";

import { BookingList } from "./booking-list";
import { ModelPanel } from "./model-panel";
import { OfferingForm } from "./offering-form";
import { SubmitButton } from "./submit-button";

type Query = Record<string, string | string[] | undefined>;

function readParam(params: Query, key: string, max: number): string {
  const value = params[key];
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, max);
}

function saveNotice(code: string): string | null {
  if (!Object.hasOwn(SAVE_NOTICES, code)) return null;
  return SAVE_NOTICES[code as SaveNotice];
}

export async function StaffDesk({ searchParams }: { searchParams: Promise<Query> }) {
  await connection();
  if (!(await hasStaffSession())) redirect("/gestiune/login");

  const params = await searchParams;
  const query = readParam(params, "q", 80);
  const modelSlug = readParam(params, "model", 80);
  const saved = readParam(params, "salvat", 8) === "1";
  const errorText = saveNotice(readParam(params, "eroare", 20));
  const [shop, models, requests, found, selected] = await Promise.all([
    getShop(),
    getModels(),
    getRequests(),
    query ? searchModels(query) : Promise.resolve([]),
    modelSlug ? getModel(modelSlug) : Promise.resolve(null),
  ]);
  const quote = selected ? await resolveQuote(selected) : null;

  return (
    <>
      <div className="staff-top">
        <h1>Gestiune</h1>
        <form action={logout} aria-label="Ieșire">
          <SubmitButton pendingLabel="Se închide…" className="staff-submit staff-submit--quiet">
            Ieși
          </SubmitButton>
        </form>
      </div>
      <nav className="staff-jump" aria-label="În pagină">
        <ul>
          <li>
            <a href="#servicii">Servicii</a>
          </li>
          <li>
            <a href="#accesorii">Accesorii</a>
          </li>
          <li>
            <a href="#modele">Modele</a>
          </li>
          <li>
            <a href="#programari">Programări</a>
          </li>
        </ul>
      </nav>
      <p className="staff-hint">Câmpurile cu * sunt obligatorii.</p>
      {errorText ? (
        <p id="aviz" className="staff-alert" role="alert" tabIndex={-1} autoFocus>
          {errorText}
        </p>
      ) : saved ? (
        <p id="aviz" className="staff-alert staff-alert--ok" role="status" tabIndex={-1} autoFocus>
          {SAVED_NOTICE}
        </p>
      ) : null}
      <section id="servicii" className="staff-section" aria-labelledby="servicii-title">
        <h2 id="servicii-title">Servicii</h2>
        <div className="staff-cards">
          {shop.services.map((service) => (
            <OfferingForm
              key={service.id}
              kind="service"
              id={service.id}
              name={service.name}
              description={service.description}
              enabled={service.enabled}
              lockOn={service.id === "diagnostic"}
              query={query}
              modelSlug={selected?.slug ?? ""}
            />
          ))}
        </div>
      </section>
      <section id="accesorii" className="staff-section" aria-labelledby="accesorii-title">
        <h2 id="accesorii-title">Accesorii</h2>
        <div className="staff-cards">
          {shop.accessories.map((item) => (
            <OfferingForm
              key={item.id}
              kind="accessory"
              id={item.id}
              name={item.name}
              description={item.description}
              enabled={item.enabled}
              priceLabel={`Preț de vânzare: ${item.price} lei`}
              query={query}
              modelSlug={selected?.slug ?? ""}
            />
          ))}
        </div>
      </section>
      <ModelPanel
        query={query}
        matches={found.slice(0, 15)}
        extra={Math.max(0, found.length - 15)}
        selected={selected}
        unknownModel={modelSlug !== "" && selected === null}
        quote={quote}
        shop={shop}
        models={models}
      />
      <BookingList requests={requests} />
    </>
  );
}
