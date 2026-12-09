import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { supabaseServer } from "@/lib/supabase/server";
import { getPublicPlans } from "@/services/public-plans";
import { LandingPage } from "@/components/landing/landing-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  return {
    title: isAr
      ? "CoopFlow — منصة تدبير التعاونيات المغربية"
      : "CoopFlow — Plateforme de gestion des coopératives marocaines",
  };
}

export default async function WelcomePage() {
  const locale = await getLocale();
  let isLoggedIn = false;
  try {
    const { data } = await (await supabaseServer()).auth.getUser();
    isLoggedIn = !!data.user;
  } catch {
    isLoggedIn = false;
  }

  const plans = await getPublicPlans();
  return <LandingPage locale={locale} currentPath="/welcome" plans={plans} isLoggedIn={isLoggedIn} />;
}
