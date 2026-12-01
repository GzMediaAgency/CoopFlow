"use client";

import type { MonthOption } from "@/lib/month";

type Props = {
  value?: string;
  options: MonthOption[];
  allLabel: string;
  ariaLabel: string;
  autoSubmit?: boolean;
};

/** Menu déroulant de filtrage par mois (soumet automatiquement le formulaire parent au changement). */
export function MonthSelect({ value, options, allLabel, ariaLabel, autoSubmit = true }: Props) {
  return (
    <select
      key={value ?? ""}
      name="month"
      defaultValue={value ?? ""}
      aria-label={ariaLabel}
      onChange={autoSubmit ? (e) => e.currentTarget.form?.requestSubmit() : undefined}
      className="rounded-lg border border-line bg-white p-2.5 text-sm"
    >
      <option value="">{allLabel}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
