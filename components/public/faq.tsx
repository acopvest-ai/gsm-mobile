/**
 * Common questions. Native details/summary, so it opens without JS;
 * CSS animates the height where the browser supports ::details-content.
 */
const QUESTIONS = [
  {
    q: "Prețul de pe site e cel final?",
    a: "E prețul orientativ pentru modelul tău, în lei. Îl confirmăm la diagnostic, înainte să începem. Dacă diferă, afli înainte și decizi tu.",
  },
  {
    q: "Cât durează o reparație?",
    a: "Dacă piesa e în atelier, de obicei ridici telefonul în aceeași zi. Dacă se comandă, durează 1–2 zile lucrătoare. Termenul apare lângă fiecare preț.",
  },
  {
    q: "Ce garanție am?",
    a: "90 de zile la piesa montată. Păstrează numărul cererii: îl găsim după el.",
  },
  {
    q: "Plătesc online?",
    a: "Nu. Nu avem coș și nu încasăm online. Rezervi un interval, aduci telefonul, plătești în atelier după reparație.",
  },
  {
    q: "Datele de pe telefon sunt în siguranță?",
    a: "Nu avem nevoie de parola ta pentru majoritatea reparațiilor. Pentru teste după montaj îți cerem să deblochezi tu telefonul, de față.",
  },
  {
    q: "Modelul meu nu e în listă. Ce fac?",
    a: "Rezervă oricum și scrie numele modelului. Verificăm piesa și te sunăm cu prețul.",
  },
] as const;

export function Faq() {
  return (
    <ul className="faq">
      {QUESTIONS.map((item) => (
        <li key={item.q} data-reveal>
          <details className="glass">
            <summary>
              {item.q}
              <i aria-hidden="true" />
            </summary>
            <p className="faq__body">{item.a}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
