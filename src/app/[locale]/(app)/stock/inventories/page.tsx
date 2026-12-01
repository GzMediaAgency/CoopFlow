import { ClipboardCheck } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { requirePermission } from "@/lib/auth/session";
import { dateFmt } from "@/lib/format";
import { buildMonthOptions, parseMonth } from "@/lib/month";
import { listInventories, listInventoryMeta } from "@/services/stock-ops";
import { Link } from "@/i18n/routing";
import { EmptyState } from "@/components/ui/empty-state";
import { MonthSelect } from "@/components/ui/month-select";
import { PdfExportButton } from "@/components/ui/pdf-export-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { StockTabs } from "../stock-tabs";
import { startInventory } from "../actions";

export default async function InventoriesPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const sp = await searchParams, t = await getTranslations("stock"), tc = await getTranslations("common"), locale = await getLocale();
  const ctx = await requirePermission("stock:read");
  const month = parseMonth(sp.month);
  const [list, meta] = await Promise.all([listInventories(ctx, { month }), listInventoryMeta(ctx)]);
  const canWrite = ctx.permissions.has("stock:write");
  const monthOpts = buildMonthOptions(locale, [...meta.months, month]);
  const Start = ({ label }: { label: string }) => <form action={startInventory}><button className="rounded-lg bg-canopy px-5 py-2.5 text-sm font-semibold text-white">{label}</button></form>;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">{t("title")}</h1>
        <div className="flex flex-wrap items-center gap-2">
          {meta.hasAny && <PdfExportButton section="stock-inventories" params={{ month }} label={tc("exportPdf")} />}
          {canWrite && meta.hasAny && <Start label={t("inv.start")} />}
        </div></div>
      <StockTabs current="inventories" month={month} />
      {!meta.hasAny ? (
        <EmptyState icon={ClipboardCheck} title={t("inv.emptyTitle")} text={t("inv.emptyText")}>{canWrite && <Start label={t("inv.startFirst")} />}</EmptyState>
      ) : (
        <>
          <form className="mb-4 flex flex-wrap gap-2" role="search">
            <MonthSelect value={month} options={monthOpts} allLabel={tc("allMonths")} ariaLabel={tc("month")} />
            <button className="rounded-lg bg-canopy px-4 py-2.5 text-sm font-medium text-white">OK</button>
            {month && <Link href="/stock/inventories" className="rounded-lg border border-line bg-white px-4 py-2.5 text-sm">{t("reset")}</Link>}
          </form>
          {list.length === 0 ? <p className="rounded-xl border border-line bg-white p-8 text-center text-ink-muted">{t("inv.emptyTitle")}</p> : (
            <ul className="divide-y divide-line rounded-xl border border-line bg-white">{list.map((i) => (
              <li key={i.id}><Link href={`/stock/inventories/${i.id}`} className="flex items-center justify-between gap-3 p-4 text-sm hover:bg-field">
                <div><p className="font-semibold">{i.reference}</p><p className="text-xs text-ink-muted">{dateFmt(i.countedAt, locale)} · {t("inv.lines", { count: i._count.lines })}</p></div>
                <StatusBadge status={i.status === "VALIDATED" ? "ACTIVE" : "SUSPENDED"} label={t(`inv.status.${i.status}`)} /></Link></li>))}</ul>
          )}
        </>
      )}
    </>
  );
}
