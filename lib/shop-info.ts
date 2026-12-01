/**
 * Public shop details in one place. Placeholder values until the real
 * address, phone and email exist; header, footer and visit block read them.
 * The phone stays text (no tel: link) while it is a placeholder.
 */
export const SHOP = {
  name: "Volber",
  legal: "GSM Volber",
  city: "București",
  address: "Strada Lorem Ipsum nr. 12, București",
  email: "loremipsum@gmail.com",
  phone: "Lorem ipsum",
  phoneIsReal: false,
} as const;

/** Opening hours. `days` are JS weekday numbers (0 = Sunday). Times in Europe/Bucharest. */
export const HOURS = [
  { label: "Luni–vineri", days: [1, 2, 3, 4, 5], open: "09:00", close: "18:00" },
  { label: "Sâmbătă", days: [6], open: "10:00", close: "14:00" },
  { label: "Duminică", days: [0], open: null, close: null },
] as const;

export const NAV_LINKS = [
  { href: "/", label: "Acasă" },
  { href: "/modele", label: "Modele" },
  { href: "/servicii", label: "Servicii" },
  { href: "/accesorii", label: "Accesorii" },
  { href: "/contact", label: "Contact" },
] as const;
