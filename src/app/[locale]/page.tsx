import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { prisma } from "@/lib/db/tenant";
import { supabaseServer } from "@/lib/supabase/server";
import { getPublicPlans } from "@/services/public-plans";
import { AppLayoutShell } from "@/components/layout/app-layout-shell";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { LandingPage } from "@/components/landing/landing-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  return {
    title: isAr
      ? "CoopFlow — منصة تدبير التعاونيات المغربية"
      : "CoopFlow — Plateforme de gestion des coopératives marocaines",
    description: isAr
      ? "أديروا تعاونيتكم باحترافية: المنخرطون، الإنتاج، المخزون، الطلبيات، المبيعات والفوترة."
      : "Pilotez votre coopérative marocaine : adhérents, production par lot, stock FIFO, commandes, ventes et facturation.",
  };
}

export default async function HomePage() {
  const locale = await getLocale();

  try {
    const { data } = await (await supabaseServer()).auth.getUser();
    if (data.user) {
      const u = await prisma.user.findUnique({
        where: { authId: data.user.id },
        select: { status: true, isSuperAdmin: true, organizationId: true },
      });
      if (u && u.status === "ACTIVE") {
        if (u.isSuperAdmin && !u.organizationId) redirect(`/${locale}/admin`);
        return (
          <AppLayoutShell>
            <DashboardView />
          </AppLayoutShell>
        );
      }
    }
  } catch (e) {
    if ((e as { digest?: string })?.digest?.startsWith("NEXT_REDIRECT")) throw e;
  }

  const plans = await getPublicPlans();
  return <LandingPage locale={locale} currentPath="/" plans={plans} />;
}
