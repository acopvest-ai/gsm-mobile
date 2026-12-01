/**
 * Unknown repair slug. Points back to the model list or a free-text booking.
 */
import Link from "next/link";
import { PageIntro } from "@/components/public/page-intro";

export default function RepairNotFound() {
  return (
    <PageIntro
      label="404"
      text="Modelul nu e"
      payoff="în listă."
      lead="Caută din nou sau lasă numele modelului în rezervare. Te sunăm cu prețul."
    >
      <div className="action-row">
        <Link className="button" href="/modele">
          Toate modelele
        </Link>
        <Link className="button button--quiet" href="/contact#rezervare">
          Rezervă
        </Link>
      </div>
    </PageIntro>
  );
}
