/**
 * Fixed Romanian notices for the staff pages.
 * The query string carries one of these keys, never the submitted text.
 */
export const LOGIN_NOTICES = {
  parola: "Eroare: parolă greșită.",
  blocat: "Eroare: prea multe încercări. Încearcă din nou peste două minute.",
  config: "Eroare: gestiunea nu este configurată.",
} as const;

export const SAVE_NOTICES = {
  invalid: "Eroare: nu am putut salva. Verifică numele, descrierea și prețul.",
  pret: "Eroare: prețul trebuie să fie un număr întreg, de la 0 la 20.000.",
  model: "Eroare: modelul nu este în lista atelierului.",
  diagnostic: "Eroare: diagnosticul rămâne disponibil.",
} as const;

export const SAVED_NOTICE = "Modificarea a fost salvată.";

export type LoginNotice = keyof typeof LOGIN_NOTICES;
export type SaveNotice = keyof typeof SAVE_NOTICES;
