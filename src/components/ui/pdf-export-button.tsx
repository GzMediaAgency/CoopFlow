import { FileDown } from "lucide-react";
import { Link } from "@/i18n/routing";

export type PdfSection = "production" | "stock" | "stock-movements" | "stock-inventories" | "orders" | "sales";

export function pdfQuery(section: PdfSection, params: Record<string, string | undefined>): Record<string, string> {
  const out: Record<string, string> = { section };
  for (const [k, v] of Object.entries(params)) {
    if (v) out[k] = v;
  }
  return out;
}

export function PdfExportButton({
  section,
  params = {},
  label,
}: {
  section: PdfSection;
  params?: Record<string, string | undefined>;
  label: string;
}) {
  return (
    <Link
      href={{ pathname: "/export/pdf", query: pdfQuery(section, params) }}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-medium text-forest transition-colors hover:bg-field"
    >
      <FileDown size={16} aria-hidden />
      {label}
    </Link>
  );
}
