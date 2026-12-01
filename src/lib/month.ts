export type MonthOption = { value: string; label: string };

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Valide un paramètre `YYYY-MM` issu de l'URL. */
export function parseMonth(raw?: string | null): string | undefined {
  const v = raw?.trim();
  return v && MONTH_RE.test(v) ? v : undefined;
}

function splitYm(ym: string): [number, number] {
  const [yStr, mStr] = ym.split("-");
  return [Number(yStr), Number(mStr)];
}

/** Retourne les bornes UTC `[from, to[` pour un mois `YYYY-MM`. */
export function monthRange(month?: string): { from: Date; to: Date } | undefined {
  const valid = parseMonth(month);
  if (!valid) return undefined;
  const [y, m] = splitYm(valid);
  return {
    from: new Date(Date.UTC(y, m - 1, 1)),
    to: new Date(Date.UTC(y, m, 1)),
  };
}

/** Extrait les mois `YYYY-MM` uniques d'une liste de dates. */
export function distinctMonths(dates: Date[]): string[] {
  return [...new Set(dates.map((d) => d.toISOString().slice(0, 7)))];
}

/** Formate un mois `YYYY-MM` dans la langue de l'interface (ex: « Décembre 2026 »). */
export function formatMonthLabel(ym: string, locale: string): string {
  const [y, m] = splitYm(ym);
  const tag = locale === "ar" ? "ar-MA" : "fr-MA";
  const label = new Intl.DateTimeFormat(tag, { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, 1)),
  );
  return locale === "fr" ? label.charAt(0).toUpperCase() + label.slice(1) : label;
}

/** Construit la liste triée (du plus récent au plus ancien) des mois disponibles pour le menu déroulant. */
export function buildMonthOptions(locale: string, extraMonths: (string | undefined)[] = [], count = 18): MonthOption[] {
  const set = new Set<string>();
  const now = new Date();
  const baseYear = now.getUTCFullYear();
  const baseMonth = now.getUTCMonth();

  for (let i = 0; i < count; i++) {
    const d = new Date(Date.UTC(baseYear, baseMonth - i, 1));
    set.add(d.toISOString().slice(0, 7));
  }
  for (const m of extraMonths) {
    const valid = parseMonth(m);
    if (valid) set.add(valid);
  }

  return [...set]
    .sort((a, b) => b.localeCompare(a))
    .map((value) => ({ value, label: formatMonthLabel(value, locale) }));
}
