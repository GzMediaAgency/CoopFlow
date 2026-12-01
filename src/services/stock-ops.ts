import type { Prisma } from "@prisma/client";
import type { requireUser } from "@/lib/auth/session";
import type { MovementInput } from "@/schemas/stock";
import { IN_TYPES } from "@/schemas/stock";
import { audit } from "@/lib/audit";
import { DomainError } from "@/lib/errors";
import { distinctMonths, monthRange } from "@/lib/month";
import { applyMovement, applyOutFifo } from "./stock";
import { stockState } from "./products";

type Ctx = Awaited<ReturnType<typeof requireUser>>;
export const PAGE_SIZE = 25;
const r3 = (n: number) => Math.round(n * 1000) / 1000;

// ---------- vue d'ensemble ----------
export async function stockOverview(ctx: Ctx, f: { q?: string; state?: "low" | "out"; month?: string }) {
  const range = monthRange(f.month);
  const soon = new Date(Date.now() + 30 * 864e5);

  const [products, expiring, dates, movAgg] = await Promise.all([
    ctx.db.product.findMany({
      where: { deletedAt: null, isActive: true, ...(f.q ? { OR: [{ name: { contains: f.q, mode: "insensitive" } }, { sku: { contains: f.q, mode: "insensitive" } }] } : {}) },
      orderBy: { name: "asc" }, take: 500, include: { inventory: true },
    }),
    ctx.db.productionBatch.findMany({ where: { remainingQty: { gt: 0 }, expiresAt: { lte: soon } }, orderBy: { expiresAt: "asc" }, take: 10, include: { product: { select: { name: true } } } }),
    ctx.db.inventoryMovement.findMany({ select: { movedAt: true }, orderBy: { movedAt: "desc" }, take: 500 }),
    range
      ? ctx.db.inventoryMovement.groupBy({
          by: ["productId", "direction"],
          where: { movedAt: { gte: range.from, lt: range.to } },
          _sum: { quantity: true },
        })
      : Promise.resolve([]),
  ]);

  const byProduct = new Map<string, { inQty: number; outQty: number }>();
  for (const m of movAgg) {
    const entry = byProduct.get(m.productId) ?? { inQty: 0, outQty: 0 };
    const qty = Number(m._sum.quantity ?? 0);
    if (m.direction === "IN") entry.inQty = r3(entry.inQty + qty);
    else entry.outQty = r3(entry.outQty + qty);
    byProduct.set(m.productId, entry);
  }

  const rows = products.map((p) => {
    const qty = Number(p.inventory?.quantity ?? 0), reserved = Number(p.inventory?.reservedQty ?? 0), min = Number(p.stockMin);
    const mov = byProduct.get(p.id);
    return {
      id: p.id, name: p.name, sku: p.sku, unit: p.unit, qty, reserved, available: r3(qty - reserved),
      min, max: p.stockMax ? Number(p.stockMax) : null, value: qty * Number(p.purchasePrice), state: stockState(qty, min),
      inQty: mov?.inQty ?? 0, outQty: mov?.outQty ?? 0,
    };
  });

  const filtered = f.state ? rows.filter((r) => r.state === f.state) : rows;
  return {
    rows: filtered, expiring, months: distinctMonths(dates.map((d) => d.movedAt)), monthActive: !!range,
    kpi: {
      value: rows.reduce((s, r) => s + r.value, 0),
      total: rows.length,
      low: rows.filter((r) => r.state === "low").length,
      out: rows.filter((r) => r.state === "out").length,
      inTotal: r3(filtered.reduce((s, r) => s + r.inQty, 0)),
      outTotal: r3(filtered.reduce((s, r) => s + r.outQty, 0)),
    },
  };
}

export type MovementFilters = { productId?: string; type?: string; month?: string; page?: number };

function movementWhere(f: MovementFilters): Prisma.InventoryMovementWhereInput {
  const range = monthRange(f.month);
  return {
    ...(f.productId ? { productId: f.productId } : {}),
    ...(f.type ? { type: f.type as never } : {}),
    ...(range ? { movedAt: { gte: range.from, lt: range.to } } : {}),
  };
}

// ---------- historique ----------
export async function listMovements(ctx: Ctx, f: MovementFilters) {
  const page = Math.max(1, f.page ?? 1);
  const where = movementWhere(f);
  const [items, count, products, dates] = await Promise.all([
    ctx.db.inventoryMovement.findMany({ where, orderBy: [{ movedAt: "desc" }, { createdAt: "desc" }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      include: { product: { select: { name: true, unit: true } }, batch: { select: { batchNumber: true } }, user: { select: { fullName: true } } } }),
    ctx.db.inventoryMovement.count({ where }),
    ctx.db.product.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    ctx.db.inventoryMovement.findMany({ select: { movedAt: true }, orderBy: { movedAt: "desc" }, take: 500 }),
  ]);
  return { items, count, products, months: distinctMonths(dates.map((d) => d.movedAt)), page, pages: Math.max(1, Math.ceil(count / PAGE_SIZE)) };
}

export const exportMovements = (ctx: Ctx, f: MovementFilters) =>
  ctx.db.inventoryMovement.findMany({
    where: movementWhere(f),
    orderBy: [{ movedAt: "desc" }, { createdAt: "desc" }],
    take: 5000,
    include: { product: { select: { name: true, unit: true } }, batch: { select: { batchNumber: true } }, user: { select: { fullName: true } } },
  });

// ---------- mouvement manuel ----------
export async function manualMovement(ctx: Ctx, input: MovementInput) {
  const product = await ctx.db.product.findFirst({ where: { id: input.productId, deletedAt: null } });
  if (!product) throw new DomainError("productNotFound");
  const isIn = (IN_TYPES as readonly string[]).includes(input.type);
  await ctx.db.$transaction(async (tx) => {
    const base = { organizationId: ctx.org.id, userId: ctx.user.id, productId: product.id, type: input.type, quantity: input.quantity, movedAt: new Date(input.movedAt), reference: input.reference, comment: input.comment };
    if (isIn) return void (await applyMovement(tx, { ...base, direction: "IN" }));
    if (input.batchId) {
      if (!(await tx.productionBatch.findFirst({ where: { id: input.batchId, productId: product.id } }))) throw new DomainError("batchNotFound");
      return void (await applyMovement(tx, { ...base, direction: "OUT", batchId: input.batchId }));
    }
    await applyOutFifo(tx, base);
  });
  await audit(ctx, "STOCK_CHANGE", "movement", undefined, { product: product.sku, type: input.type, quantity: input.quantity });
}

// ---------- inventaire physique ----------
export async function listInventories(ctx: Ctx, f: { month?: string } = {}) {
  const range = monthRange(f.month);
  return ctx.db.inventoryCount.findMany({
    where: range ? { countedAt: { gte: range.from, lt: range.to } } : undefined,
    orderBy: { countedAt: "desc" },
    take: 500,
    include: { _count: { select: { lines: true } } },
  });
}

export async function listInventoryMeta(ctx: Ctx) {
  const [total, dates] = await Promise.all([
    ctx.db.inventoryCount.count(),
    ctx.db.inventoryCount.findMany({ select: { countedAt: true }, orderBy: { countedAt: "desc" }, take: 500 }),
  ]);
  return { hasAny: total > 0, months: distinctMonths(dates.map((d) => d.countedAt)) };
}

export const getInventory = (ctx: Ctx, id: string) =>
  ctx.db.inventoryCount.findFirst({ where: { id }, include: { lines: { include: { product: { select: { name: true, sku: true, unit: true } } }, orderBy: { product: { name: "asc" } } } } });

export async function createInventory(ctx: Ctx) {
  const n = (await ctx.db.inventoryCount.count()) + 1;
  const products = await ctx.db.product.findMany({ where: { deletedAt: null, isActive: true }, include: { inventory: true } });
  if (!products.length) throw new DomainError("noProducts");
  const inv = await ctx.db.inventoryCount.create({ data: {
    organizationId: ctx.org.id, reference: `INV-${new Date().getFullYear()}-${String(n).padStart(3, "0")}`, status: "IN_PROGRESS", createdById: ctx.user.id,
    lines: { create: products.map((p) => ({ productId: p.id, theoreticalQty: p.inventory?.quantity ?? 0, unitCost: p.purchasePrice })) }, // photographie du stock théorique
  } });
  await audit(ctx, "CREATE", "inventory_count", inv.id, { reference: inv.reference });
  return inv;
}

export async function saveCounts(ctx: Ctx, id: string, entries: [string, string][]) {
  const inv = await ctx.db.inventoryCount.findFirst({ where: { id, status: { in: ["DRAFT", "IN_PROGRESS"] } } });
  if (!inv) throw new DomainError("inventoryClosed");
  for (const [lineId, raw] of entries) {
    const qty = raw === "" ? null : Number(raw);
    if (qty !== null && (!Number.isFinite(qty) || qty < 0)) throw new DomainError("invalidQuantity");
    // la ligne doit appartenir à CET inventaire (donc à cette coopérative)
    await ctx.db.inventoryCountLine.updateMany({ where: { id: lineId, inventoryCountId: inv.id }, data: { actualQty: qty } });
  }
}

/** Valide l'inventaire : chaque écart devient un mouvement « Ajustement » (calculé sur le stock au moment de la validation). */
export async function validateInventory(ctx: Ctx, id: string) {
  await ctx.db.$transaction(async (tx) => {
    const lock = await tx.inventoryCount.updateMany({ where: { id, status: { in: ["DRAFT", "IN_PROGRESS"] } }, data: { status: "VALIDATED", validatedAt: new Date() } });
    if (lock.count === 0) throw new DomainError("inventoryClosed"); // déjà validé (double clic, deux onglets…)
    const inv = await tx.inventoryCount.findFirst({ where: { id }, include: { lines: true } });
    const counted = inv?.lines.filter((l) => l.actualQty !== null) ?? [];
    if (!inv || counted.length === 0) throw new DomainError("nothingCounted");
    for (const l of counted) {
      const current = Number((await tx.inventory.findFirst({ where: { productId: l.productId } }))?.quantity ?? 0);
      const diff = r3(Number(l.actualQty) - current);
      if (diff === 0) continue;
      const base = { organizationId: ctx.org.id, userId: ctx.user.id, productId: l.productId, type: "ADJUSTMENT" as const, quantity: Math.abs(diff), reference: inv.reference, comment: "Inventaire physique", inventoryCountId: id };
      if (diff > 0) await applyMovement(tx, { ...base, direction: "IN" });
      else await applyOutFifo(tx, base);
    }
  });
  await audit(ctx, "STOCK_CHANGE", "inventory_count", id, { validated: true });
}
