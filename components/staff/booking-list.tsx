/**
 * Read-only list of repair bookings, newest first.
 */
import type { RepairRequest } from "@/lib/catalog";

const whenFormat = new Intl.DateTimeFormat("ro-RO", {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return whenFormat.format(date);
}

export function BookingList({ requests }: { requests: RepairRequest[] }) {
  const items = [...requests].sort((left, right) => right.createdAt.localeCompare(left.createdAt));

  return (
    <section id="programari" className="staff-section" aria-labelledby="programari-title">
      <h2 id="programari-title">Programări</h2>
      {items.length === 0 ? (
        <p className="staff-meta">Nicio programare.</p>
      ) : (
        <ol className="staff-bookings">
          {items.map((request) => (
            <li key={request.id} className="staff-booking">
              <dl>
                <dt>Data</dt>
                <dd>
                  <time dateTime={request.createdAt}>{formatWhen(request.createdAt)}</time>
                </dd>
                <dt>Nume</dt>
                <dd>{request.name}</dd>
                <dt>Telefon</dt>
                <dd>{request.phone}</dd>
                <dt>Model</dt>
                <dd>{request.model}</dd>
                <dt>Defect</dt>
                <dd>{request.defect}</dd>
                <dt>Interval</dt>
                <dd>{request.interval}</dd>
                {request.message ? (
                  <>
                    <dt>Mesaj</dt>
                    <dd>{request.message}</dd>
                  </>
                ) : null}
              </dl>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
