import { prisma } from "@/lib/db/tenant";
import { PLANS_CATALOG, type PlanTier } from "@/services/settings";

/** Retourne le catalogue des formules (enrichi avec les tarifs configurés en base si disponibles). */
export async function getPublicPlans(): Promise<PlanTier[]> {
  try {
    const dbPlans = await prisma.subscriptionPlan.findMany();
    if (!dbPlans.length) return PLANS_CATALOG;
    const byCode = new Map(dbPlans.map((p) => [p.code, p]));
    return PLANS_CATALOG.map((tier) => {
      const db = byCode.get(tier.code);
      if (!db) return tier;
      const yearly = db.priceYearly ? Number(db.priceYearly) : Number(db.priceMonthly) * 12;
      return {
        ...tier,
        priceMonthly: Number(db.priceMonthly),
        priceYearly: yearly,
        maxUsers: db.maxUsers,
        maxMembers: db.maxMembers,
      };
    });
  } catch {
    return PLANS_CATALOG;
  }
}
