import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type { OrderStatus } from "@prisma/client";
import { requirePermission } from "@/lib/auth/session";
import { audit } from "@/lib/audit";
import { dateFmt, money } from "@/lib/format";
import { formatMonthLabel, parseMonth } from "@/lib/month";
import { MANUAL_TYPES } from "@/schemas/stock";
import { exportOrders, FLOW } from "@/services/orders";
import { exportProductions } from "@/services/production";
import { exportSales } from "@/services/sales";
import { exportMovements, listInventories, stockOverview } from "@/services/stock-ops";
import { Link } from "@/i18n/routing";
import { AutoPrint } from "@/components/ui/auto-print";
import { PrintButton } from "@/components/ui/print-button";

type SP = {
  section?: string;
  month?: string;
  q?: string;
  product?: string;
  state?: string;
  type?: string;
  status?: string;
};

type PdfDoc = {
  title: string;
  filename: string;
  backHref: { pathname: string; query?: Record<string, string> };
  kpis: { label: string; value: string; tone?: string }[];
  columns: string[];
  rows: string[][];
  footerRow?: string[];
  emptyText: string;
};

const UUID = /^[0-9a-f-]{36}$/i;
const ALL_MOV_TYPES = ["PRODUCTION", "SALE", "ADJUSTMENT", ...MANUAL_TYPES];
const r3 = (n: number) => Math.round(n * 1000) / 1000;

function backQuery(entries: Record<string, string | undefined>): Record<string, string> | undefined {
  const clean = Object.fromEntries(Object.entries(entries).filter(([, v]) => !!v)) as Record<string, string>;
  return Object.keys(clean).length ? clean : undefined;
}

async function buildPdfDocument(sp: SP, locale: string): Promise<{ doc: PdfDoc; ctx: Awaited<ReturnType<typeof requirePermission>> }> {
  const tc = await getTranslations("common");
  const tu = await getTranslations("units");
  const q = sp.q?.trim().slice(0, 80) || undefined;
  const month = parseMonth(sp.month);
  const productId = sp.product && UUID.test(sp.product) ? sp.product : undefined;
  const m = (v: unknown) => money(v, locale);
  const periodSuffix = month ?? "all";

  switch (sp.section) {
    case "production": {
      const ctx = await requirePermission("production:read");
      const t = await getTranslations("production");
      const items = await exportProductions(ctx, { q, productId, month });
      const totalsByUnit = new Map<string, number>();
      for (const r of items) {
        totalsByUnit.set(r.unit, r3((totalsByUnit.get(r.unit) ?? 0) + Number(r.quantity)));
      }
      const qtySummary = [...totalsByUnit.entries()].map(([u, sum]) => `${sum} ${tu(u)}`).join(" · ") || "0";
      return {
        ctx,
        doc: {
          title: t("title"),
          filename: `CoopFlow-Production-${periodSuffix}`,
          backHref: { pathname: "/production", query: backQuery({ q, product: productId, month }) },
          kpis: [
            { label: tc("pdfTotalRows"), value: String(items.length) },
            { label: t("cols.quantity"), value: qtySummary, tone: "text-canopy" },
          ],
          columns: [t("cols.date"), t("cols.product"), t("cols.quantity"), t("cols.producer"), t("fields.plotOrUnit"), t("cols.batch")],
          rows: items.map((r) => [
            dateFmt(r.producedAt, locale),
            r.product.name,
            `${Number(r.quantity)} ${tu(r.unit)}`,
            r.member ? `${r.member.firstName} ${r.member.lastName}` : (r.groupName ?? "—"),
            r.plotOrUnit ?? "—",
            r.batch?.batchNumber ?? "—",
          ]),
          emptyText: t("noResults"),
        },
      };
    }

    case "stock": {
      const ctx = await requirePermission("stock:read");
      const t = await getTranslations("stock");
      const ts = await getTranslations("products.stockState");
      const state = sp.state === "low" || sp.state === "out" ? sp.state : undefined;
      const { rows, monthActive, kpi } = await stockOverview(ctx, { q, state, month });
      const kpis: PdfDoc["kpis"] = [
        { label: t("kpi.value"), value: m(kpi.value), tone: "text-canopy" },
        { label: t("kpi.products"), value: String(kpi.total) },
        { label: t("kpi.low"), value: String(kpi.low), tone: "text-gold-deep" },
        { label: t("kpi.out"), value: String(kpi.out), tone: "text-clay" },
      ];
      if (monthActive) {
        kpis.push({ label: t("cols.monthIn"), value: `+${kpi.inTotal}`, tone: "text-canopy" });
        kpis.push({ label: t("cols.monthOut"), value: `−${kpi.outTotal}`, tone: "text-clay" });
      }
      const cols = monthActive
        ? [t("cols.product"), "SKU", t("cols.monthIn"), t("cols.monthOut"), t("cols.current"), t("cols.reserved"), t("cols.available"), t("cols.minmax"), t("cols.value"), t("cols.state")]
        : [t("cols.product"), "SKU", t("cols.current"), t("cols.reserved"), t("cols.available"), t("cols.minmax"), t("cols.value"), t("cols.state")];
      return {
        ctx,
        doc: {
          title: t("title"),
          filename: `CoopFlow-Stock-${periodSuffix}`,
          backHref: { pathname: "/stock", query: backQuery({ q, state, month }) },
          kpis,
          columns: cols,
          rows: rows.map((r) => {
            const head = [r.name, r.sku];
            const mov = monthActive ? [`+${r.inQty} ${tu(r.unit)}`, `−${r.outQty} ${tu(r.unit)}`] : [];
            const tail = [
              `${r.qty} ${tu(r.unit)}`,
              String(r.reserved),
              String(r.available),
              `${r.min}${r.max ? ` / ${r.max}` : ""}`,
              m(r.value),
              ts(r.state),
            ];
            return [...head, ...mov, ...tail];
          }),
          emptyText: t("none"),
        },
      };
    }

    case "stock-movements": {
      const ctx = await requirePermission("stock:read");
      const t = await getTranslations("stock");
      const tm = await getTranslations("movementType");
      const type = ALL_MOV_TYPES.find((x) => x === sp.type);
      const items = await exportMovements(ctx, { productId, type, month });
      const inCount = items.filter((x) => x.direction === "IN").length;
      const outCount = items.filter((x) => x.direction === "OUT").length;
      return {
        ctx,
        doc: {
          title: `${t("title")} — ${t("tabs.movements")}`,
          filename: `CoopFlow-Mouvements-${periodSuffix}`,
          backHref: { pathname: "/stock/movements", query: backQuery({ product: productId, type, month }) },
          kpis: [
            { label: tc("pdfTotalRows"), value: String(items.length) },
            { label: t("cols.monthIn"), value: String(inCount), tone: "text-canopy" },
            { label: t("cols.monthOut"), value: String(outCount), tone: "text-clay" },
          ],
          columns: [t("fields.movedAt"), t("fields.productId"), t("fields.type"), t("fields.quantity"), t("fields.batchId"), t("fields.reference")],
          rows: items.map((mov) => [
            dateFmt(mov.movedAt, locale),
            mov.product.name,
            tm(mov.type),
            `${mov.direction === "IN" ? "+" : "−"}${Number(mov.quantity)} ${tu(mov.product.unit)}`,
            mov.batch?.batchNumber ?? "—",
            mov.reference ?? mov.comment ?? "—",
          ]),
          emptyText: t("noMovements"),
        },
      };
    }

    case "stock-inventories": {
      const ctx = await requirePermission("stock:read");
      const t = await getTranslations("stock");
      const items = await listInventories(ctx, { month });
      const validated = items.filter((i) => i.status === "VALIDATED").length;
      return {
        ctx,
        doc: {
          title: `${t("title")} — ${t("tabs.inventories")}`,
          filename: `CoopFlow-Inventaires-${periodSuffix}`,
          backHref: { pathname: "/stock/inventories", query: backQuery({ month }) },
          kpis: [
            { label: tc("pdfTotalRows"), value: String(items.length) },
            { label: t("inv.status.VALIDATED"), value: String(validated), tone: "text-canopy" },
          ],
          columns: [t("fields.reference"), t("fields.movedAt"), t("cols.product"), t("cols.state")],
          rows: items.map((i) => [
            i.reference,
            dateFmt(i.countedAt, locale),
            t("inv.lines", { count: i._count.lines }),
            t(`inv.status.${i.status}`),
          ]),
          emptyText: t("inv.emptyTitle"),
        },
      };
    }

    case "orders": {
      const ctx = await requirePermission("orders:read");
      const t = await getTranslations("orders");
      const to = await getTranslations("orderStatus");
      const tp = await getTranslations("paymentState");
      const status = (Object.keys(FLOW) as OrderStatus[]).find((s) => s === sp.status);
      const items = await exportOrders(ctx, { q, status, month });
      const sumHt = items.reduce((s, o) => s + Number(o.subtotal), 0);
      const sumVat = items.reduce((s, o) => s + Number(o.taxTotal), 0);
      const sumTtc = items.reduce((s, o) => s + Number(o.total), 0);
      return {
        ctx,
        doc: {
          title: t("title"),
          filename: `CoopFlow-Commandes-${periodSuffix}`,
          backHref: { pathname: "/orders", query: backQuery({ q, status, month }) },
          kpis: [
            { label: tc("pdfTotalRows"), value: String(items.length) },
            { label: t("totals.subtotal"), value: m(sumHt) },
            { label: t("totals.vat"), value: m(sumVat) },
            { label: t("totals.total"), value: m(sumTtc), tone: "text-canopy" },
          ],
          columns: [t("cols.number"), t("cols.customer"), t("cols.date"), t("cols.status"), t("cols.payment"), t("totals.subtotal"), t("totals.vat"), t("cols.total")],
          rows: items.map((o) => [
            o.number,
            o.customer.name,
            dateFmt(o.orderedAt, locale),
            to(o.status),
            tp(o.paymentState),
            m(o.subtotal),
            m(o.taxTotal),
            m(o.total),
          ]),
          footerRow: items.length ? [tc("pdfTotal"), "", "", "", "", m(sumHt), m(sumVat), m(sumTtc)] : undefined,
          emptyText: t("noResults"),
        },
      };
    }

    case "sales": {
      const ctx = await requirePermission("sales:read");
      const t = await getTranslations("sales");
      const tp = await getTranslations("paymentState");
      const to = await getTranslations("orders");
      const items = await exportSales(ctx, { q, month });
      const sumHt = items.reduce((s, x) => s + Number(x.subtotal), 0);
      const sumVat = items.reduce((s, x) => s + Number(x.taxTotal), 0);
      const sumTtc = items.reduce((s, x) => s + Number(x.total), 0);
      const sumPaid = items.reduce((s, x) => s + Number(x.amountPaid), 0);
      return {
        ctx,
        doc: {
          title: t("title"),
          filename: `CoopFlow-Ventes-${periodSuffix}`,
          backHref: { pathname: "/sales", query: backQuery({ q, month }) },
          kpis: [
            { label: tc("pdfTotalRows"), value: String(items.length) },
            { label: to("totals.subtotal"), value: m(sumHt) },
            { label: to("totals.total"), value: m(sumTtc), tone: "text-canopy" },
            { label: tc("pdfPaid"), value: m(sumPaid) },
          ],
          columns: [t("cols.number"), t("cols.customer"), t("cols.date"), to("invoice"), t("cols.payment"), to("totals.subtotal"), to("totals.vat"), t("cols.total"), tc("pdfPaid")],
          rows: items.map((s) => [
            s.number,
            s.customer?.name ?? "—",
            dateFmt(s.soldAt, locale),
            s.invoices[0]?.number ?? "—",
            tp(s.paymentState),
            m(s.subtotal),
            m(s.taxTotal),
            m(s.total),
            m(s.amountPaid),
          ]),
          footerRow: items.length ? [tc("pdfTotal"), "", "", "", "", m(sumHt), m(sumVat), m(sumTtc), m(sumPaid)] : undefined,
          emptyText: t("noResults"),
        },
      };
    }

    default:
      notFound();
  }
}

export default async function PdfExportPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const locale = await getLocale();
  const tc = await getTranslations("common");
  const { doc, ctx } = await buildPdfDocument(sp, locale);
  const month = parseMonth(sp.month);
  const org = ctx.org;

  await audit(ctx, "EXPORT", `pdf_${sp.section}`, undefined, { month, count: doc.rows.length }).catch(() => undefined);

  return (
    <div className="min-h-dvh bg-field p-4 lg:p-8 print:bg-white print:p-0">
      <AutoPrint title={doc.filename} />

      <div className="mx-auto mb-4 flex max-w-5xl flex-wrap items-center justify-between gap-2 print:hidden">
        <Link
          href={doc.backHref}
          className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-field"
        >
          <ArrowLeft size={16} aria-hidden />
          {tc("back")}
        </Link>
        <PrintButton label={tc("savePdf")} />
      </div>

      <article className="mx-auto max-w-5xl rounded-2xl border border-line bg-white p-6 shadow-sm lg:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-forest pb-5">
          <div className="text-sm">
            <p className="font-display text-xl font-bold text-forest">{org.name}</p>
            {(org.address || org.city) && <p className="text-ink-muted">{[org.address, org.city].filter(Boolean).join(", ")}</p>}
            {org.phone && <p className="text-ink-muted" dir="ltr">{org.phone}</p>}
            {org.email && <p className="text-ink-muted">{org.email}</p>}
            {(org.ice || org.taxId) && (
              <p className="mt-1 text-xs text-ink-muted">
                {[org.ice && `ICE ${org.ice}`, org.taxId && `IF ${org.taxId}`].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>

          <div className="text-end">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-deep">CoopFlow</p>
            <h1 className="font-display text-2xl font-bold text-forest">{doc.title}</h1>
            <p className="mt-1 text-sm font-medium text-ink">
              {tc("period")} : {month ? formatMonthLabel(month, locale) : tc("allMonths")}
            </p>
            {sp.q?.trim() && <p className="text-xs text-ink-muted">{tc("pdfFilter")} : « {sp.q.trim()} »</p>}
            <p className="mt-1 text-xs text-ink-muted">
              {tc("generatedOn")} {dateFmt(new Date(), locale)}
            </p>
          </div>
        </div>

        <dl className="my-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {doc.kpis.map((k) => (
            <div key={k.label} className="rounded-xl border border-line bg-field/60 p-3">
              <dt className="text-xs text-ink-muted">{k.label}</dt>
              <dd className={`mt-0.5 font-display text-lg font-bold ${k.tone ?? "text-ink"}`}>{k.value}</dd>
            </div>
          ))}
        </dl>

        {doc.rows.length === 0 ? (
          <p className="rounded-xl border border-line p-8 text-center text-sm text-ink-muted">{doc.emptyText}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead className="border-y border-line bg-field text-ink-muted">
                <tr>
                  {doc.columns.map((c) => (
                    <th key={c} scope="col" className="px-3 py-2.5 text-start font-semibold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {doc.rows.map((row, idx) => (
                  <tr key={idx} className="border-b border-line">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-3 py-2">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              {doc.footerRow && (
                <tfoot>
                  <tr className="border-t-2 border-forest bg-field/80 font-bold text-forest">
                    {doc.footerRow.map((cell, ci) => (
                      <td key={ci} className="px-3 py-2.5">
                        {cell}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-between gap-2 border-t border-line pt-3 text-xs text-ink-muted">
          <span>{org.name} — {doc.title}</span>
          <span>{ctx.user.fullName} · {dateFmt(new Date(), locale)}</span>
        </div>
      </article>
    </div>
  );
}
