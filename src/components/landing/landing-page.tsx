import {
  ArrowRight,
  BarChart3,
  Boxes,
  Check,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  FileDown,
  FolderOpen,
  Layers,
  QrCode,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Sprout,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import type { PlanTier } from "@/services/settings";

type Props = {
  locale: string;
  currentPath: "/" | "/welcome";
  plans: PlanTier[];
  isLoggedIn?: boolean;
};

type BenefitItem = { icon: LucideIcon; title: string; text: string; badge: string };
type ModuleItem = { icon: LucideIcon; title: string; desc: string };

const COPY = {
  fr: {
    brandSub: "Plateforme des Coopératives",
    nav: { benefits: "Avantages", modules: "Modules", pricing: "Tarifs", steps: "Comment ça marche" },
    ctaLogin: "Connexion",
    ctaStart: "Essai gratuit 30 jours",
    ctaDashboard: "Mon tableau de bord",
    heroBadge: "Conforme Loi 112-12 · 30 jours d’essai gratuit",
    heroTitle: "Pilotez votre coopérative avec précision, de la récolte à la facturation.",
    heroSub:
      "La plateforme tout-en-un conçue pour les coopératives marocaines : adhérents, parts sociales, production par lot, stock FIFO, commandes, ventes, factures conformes et traçabilité QR Code.",
    heroPrimary: "Créer ma coopérative gratuitement",
    heroSecondary: "Découvrir les formules",
    trustPoints: ["30 jours gratuits sans carte bancaire", "Français & Arabe (RTL) natifs", "Données isolées & sécurisées"],
    mock: {
      org: "Coopérative Argan Tiznit",
      period: "Tableau de bord · Temps réel",
      revLabel: "Chiffre d’affaires du mois",
      revVal: "148 500 DH",
      revTrend: "+24% vs mois dernier",
      kpi1Label: "Adhérents actifs",
      kpi1Val: "84",
      kpi2Label: "Lots tracés QR",
      kpi2Val: "32 lots",
      kpi3Label: "Commandes en cours",
      kpi3Val: "12",
      flowTitle: "Flux automatique en un clic",
      flowSteps: ["Production", "Stock FIFO", "Commande", "Facture & Paiement"],
      alertText: "Export PDF mensuel prêt · Traçabilité QR activée",
    },
    benefitsEyebrow: "Pourquoi CoopFlow ?",
    benefitsTitle: "Conçu pour simplifier la gestion quotidienne aux dirigeants de coopératives",
    benefitsSub:
      "Remplacez les cahiers papier et fichiers Excel dispersés par un outil fiable, pensé pour le terrain et conforme aux exigences réglementaires.",
    benefits: [
      {
        icon: ShieldCheck,
        badge: "Loi 112-12",
        title: "Registre des adhérents & parts sociales",
        text: "Centralisez vos membres, CIN, cotisations, parts sociales et dossiers juridiques avec historique complet pour vos assemblées générales.",
      },
      {
        icon: QrCode,
        badge: "Traçabilité",
        title: "Production par lot & fiche QR Code publique",
        text: "Chaque récolte ou transformation génère un numéro de lot traçable jusqu’au client final, valorisant l’origine de vos produits du terroir.",
      },
      {
        icon: Boxes,
        badge: "Stock FIFO",
        title: "Maîtrise du stock & alertes de péremption",
        text: "Sorties automatiques des lots les plus anciens, stock réservé par commande, inventaires physiques et alertes avant rupture ou expiration.",
      },
      {
        icon: FileCheck2,
        badge: "Facturation",
        title: "Commandes, ventes & factures conformes",
        text: "Transformez vos commandes en ventes, émettez des factures avec TVA, suivez les encaissements et envoyez des relances par e-mail ou WhatsApp.",
      },
      {
        icon: FileDown,
        badge: "Rapports PDF",
        title: "Filtres mensuels & exports PDF / Excel",
        text: "Filtrez Production, Stocks, Commandes et Ventes mois par mois et exportez en un clic des documents A4 prêts à imprimer ou partager.",
      },
      {
        icon: Users,
        badge: "Multi-rôles",
        title: "Équipe structurée & bilingue FR / AR",
        text: "Attribuez des accès précis (Président, Gérant, Comptable, Responsable Stock, Agent) sur ordinateur ou téléphone, en français ou en arabe.",
      },
    ] as BenefitItem[],
    modulesEyebrow: "Tout-en-un",
    modulesTitle: "Tous vos pôles d’activité connectés sans double saisie",
    modules: [
      { icon: Users, title: "Membres & Cotisations", desc: "Fiches adhérents, parts sociales et appels de cotisation." },
      { icon: Sprout, title: "Production & Lots", desc: "Suivi par producteur, parcelle, qualité et prix de revient." },
      { icon: Boxes, title: "Stocks & Inventaires", desc: "Mouvements automatiques, lots FIFO et comptage réel." },
      { icon: ClipboardList, title: "Commandes Clients", desc: "Réservation de stock à la confirmation, suivi jusqu’à livraison." },
      { icon: ShoppingCart, title: "Ventes & Factures", desc: "Vente comptoir ou sur commande, TVA et reçus instantanés." },
      { icon: Wallet, title: "Dépenses & Trésorerie", desc: "Charges par catégorie, crédit fournisseur et résultat net." },
      { icon: BarChart3, title: "Rapports & PDF", desc: "Bilans mensuels, trimestriels, annuels et exports CSV / PDF." },
      { icon: FolderOpen, title: "Documents & Coffre", desc: "Statuts, PV d’assemblée, agréments et alertes d’échéance." },
    ] as ModuleItem[],
    pricingEyebrow: "Tarifs transparents",
    pricingTitle: "Des formules adaptées à la taille de chaque coopérative",
    pricingSub:
      "Démarrez avec 30 jours d’essai gratuit complet sur le plan Professionnel — aucune carte bancaire demandée. Paiement annuel simple par virement bancaire.",
    perYear: "DH / an",
    perMonthHint: "soit env. {amount} DH / mois",
    usersLabel: "utilisateurs",
    membersLabel: "adhérents",
    unlimited: "Illimités",
    choosePlan: "Démarrer l’essai gratuit (30 jours)",
    trialNote: "Inclus : 30 jours d’essai gratuit complet · Sans engagement · Accompagnement à la prise en main",
    stepsEyebrow: "Prise en main rapide",
    stepsTitle: "Opérationnel en 3 étapes simples",
    steps: [
      { n: "01", title: "Créez votre espace en 1 minute", text: "Inscrivez votre coopérative et profitez immédiatement de 30 jours d’essai gratuit." },
      { n: "02", title: "Importez vos données", text: "Ajoutez vos membres, produits et stocks manuellement ou en quelques secondes depuis Excel / CSV." },
      { n: "03", title: "Pilotez au quotidien", text: "Invitez votre équipe, suivez vos ventes et éditez vos bilans PDF en un clic." },
    ],
    ctaBannerTitle: "Prêt à moderniser la gestion de votre coopérative ?",
    ctaBannerSub: "Rejoignez les coopératives marocaines qui gagnent du temps et sécurisent leur comptabilité avec CoopFlow.",
    ctaBannerPrimary: "Commencer mes 30 jours gratuits",
    ctaBannerSecondary: "Se connecter",
    footerDesc: "Plateforme SaaS de gestion complète dédiée aux coopératives agricoles, artisanales, féminines et de terroir au Maroc.",
    footerLinksTitle: "Navigation",
    footerLegalTitle: "Cadre légal",
    terms: "Conditions Générales d’Utilisation",
    privacy: "Politique de Confidentialité (CNDP)",
    copyright: "© 2026 CoopFlow. Tous droits réservés.",
  },
  ar: {
    brandSub: "منصة التعاونيات المغربية",
    nav: { benefits: "المزايا", modules: "الوحدات", pricing: "الباقات والأسعار", steps: "كيف تعمل المنصة" },
    ctaLogin: "تسجيل الدخول",
    ctaStart: "تجربة مجانية 30 يوماً",
    ctaDashboard: "لوحة القيادة",
    heroBadge: "متوافق مع القانون 112-12 · 30 يوماً تجربة مجانية",
    heroTitle: "أديروا تعاونيتكم بدقة واحترافية، من الإنتاج إلى الفوترة والتحصيل.",
    heroSub:
      "المنصة السحابية الشاملة المصممة للتعاونيات المغربية: سجل المنخرطين، الحصص الاجتماعية، الإنتاج بالدفعات، مخزون FIFO، الطلبيات، المبيعات، الفواتير والتتبع برمز QR.",
    heroPrimary: "إنشاء حساب تعاونيتي مجاناً",
    heroSecondary: "اكتشف الباقات والأسعار",
    trustPoints: ["30 يوماً مجاناً دون بطاقة بنكية", "واجهة عربية وفرنسية متكاملة", "معطيات معزولة وآمنة 100%"],
    mock: {
      org: "تعاونية أركان تيزنيت",
      period: "لوحة القيادة · مباشر",
      revLabel: "رقم معاملات الشهر",
      revVal: "148,500 د.م.",
      revTrend: "+24% مقارنة بالشهر الماضي",
      kpi1Label: "منخرط نشط",
      kpi1Val: "84",
      kpi2Label: "دفعة متتبعة QR",
      kpi2Val: "32 دفعة",
      kpi3Label: "طلبيات جارية",
      kpi3Val: "12",
      flowTitle: "ترابط تلقائي بنقرة واحدة",
      flowSteps: ["الإنتاج", "المخزون FIFO", "الطلبية", "الفاتورة والأداء"],
      alertText: "تصدير PDF الشهري جاهز · التتبع عبر QR مفعّل",
    },
    benefitsEyebrow: "لماذا CoopFlow ؟",
    benefitsTitle: "مصممة لتبسيط التسيير اليومي لرؤساء ومديري التعاونيات",
    benefitsSub:
      "تخلّصوا من السجلات الورقية وملفات Excel المتفرقة وانتقلوا إلى نظام موثوق ومتكامل يحترم خصوصية التعاونيات المغربية.",
    benefits: [
      {
        icon: ShieldCheck,
        badge: "القانون 112-12",
        title: "سجل المنخرطين والحصص الاجتماعية",
        text: "تنظيم كامل لبطاقات الأعضاء، رقم البطاقة الوطنية، المساهمات، الحصص الاجتماعية والوثائق القانونية للجمع العام.",
      },
      {
        icon: QrCode,
        badge: "تتبع الأصالة",
        title: "الإنتاج بالدفعات وبطاقة QR عمومية",
        text: "كل عملية إنتاج تنشئ رقم دفعة قابل للتتبع حتى الزبون النهائي، مما يعزز الثقة في جودة منتجاتكم المجالية.",
      },
      {
        icon: Boxes,
        badge: "مخزون FIFO",
        title: "ضبط المخزون وتنبيهات انتهاء الصلاحية",
        text: "إخراج تلقائي للدفعات الأقدم أولاً، حجز المخزون عند تأكيد الطلبية، جرد فعلي وتنبيهات قبل النفاد أو انتهاء الصلاحية.",
      },
      {
        icon: FileCheck2,
        badge: "الفوترة",
        title: "الطلبيات، المبيعات والفواتير النظامية",
        text: "حوّلوا الطلبيات إلى مبيعات، أصدروا فواتير بالضريبة، تتبعوا المدفوعات وأرسلوا التذكيرات عبر البريد أو WhatsApp.",
      },
      {
        icon: FileDown,
        badge: "تقارير PDF",
        title: "تصفية شهرية وتصدير PDF و Excel",
        text: "صفّوا الإنتاج، المخزون، الطلبيات والمبيعات حسب الشهر وصدّروا تقارير A4 جاهزة للطباعة أو العرض على المكتب المسير.",
      },
      {
        icon: Users,
        badge: "أدوار متعددة",
        title: "صلاحيات دقيقة للفريق بالعربية والفرنسية",
        text: "امنحوا كل عضو صلاحيته المناسبة (الرئيس، المسير، المحاسب، مسؤول المخزون، الوكيل) من الحاسوب أو الهاتف.",
      },
    ] as BenefitItem[],
    modulesEyebrow: "نظام متكامل",
    modulesTitle: "جميع أنشطة التعاونية مترابطة دون إعادة إدخال",
    modules: [
      { icon: Users, title: "الأعضاء والمساهمات", desc: "ملفات المنخرطين، الحصص الاجتماعية وتتبع المساهمات." },
      { icon: Sprout, title: "الإنتاج والدفعات", desc: "تتبع حسب المنتج، القطعة، الجودة وتكلفة الوحدة." },
      { icon: Boxes, title: "المخزون والجرد", desc: "حركات تلقائية، دفعات FIFO ومطابقة الجرد الفعلي." },
      { icon: ClipboardList, title: "طلبيات الزبائن", desc: "حجز المخزون عند التأكيد وتتبع مراحل التسليم." },
      { icon: ShoppingCart, title: "المبيعات والفواتير", desc: "بيع مباشر أو عبر طلبية مع فواتير وإيصالات فورية." },
      { icon: Wallet, title: "المصاريف والخزينة", desc: "تتبع التكاليف حسب الفئة، ديون الموردين والنتيجة الصافية." },
      { icon: BarChart3, title: "التقارير و PDF", desc: "حصيلة شهرية، ربع سنوية وسنوية مع تصدير CSV و PDF." },
      { icon: FolderOpen, title: "أرشيف الوثائق", desc: "القانون الأساسي، المحاضر، الاعتمادات وتنبيهات انتهاء الصلاحية." },
    ] as ModuleItem[],
    pricingEyebrow: "باقات واضحة",
    pricingTitle: "خطط اشتراك تناسب حجم كل تعاونية",
    pricingSub:
      "ابدؤوا بفترة تجريبية مجانية لمدة 30 يوماً على الخطة الاحترافية — دون بطاقة بنكية. أداء سنوي بسيط عبر التحويل البنكي.",
    perYear: "درهم / سنة",
    perMonthHint: "أي حوالي {amount} درهم / شهر",
    usersLabel: "مستخدمين",
    membersLabel: "منخرط",
    unlimited: "غير محدود",
    choosePlan: "ابدأ التجربة المجانية (30 يوماً)",
    trialNote: "مشمول: 30 يوماً تجربة مجانية كاملة · دون أي التزام مسبق · مواكبة في الانطلاق",
    stepsEyebrow: "انطلاقة سريعة",
    stepsTitle: "جاهز للعمل في 3 خطوات بسيطة",
    steps: [
      { n: "01", title: "أنشئوا فضاء تعاونيتكم في دقيقة", text: "سجّلوا التعاونية واستفيدوا فوراً من 30 يوماً تجربة مجانية كاملة." },
      { n: "02", title: "استوردوا بياناتكم بسهولة", text: "أضيفوا الأعضاء والمنتجات والمخزون يدوياً أو عبر استيراد ملفات Excel / CSV." },
      { n: "03", title: "سيّروا التعاونية يومياً", text: "ادعوا فريق العمل، تابعوا المبيعات واستخرجوا تقارير PDF بنقرة واحدة." },
    ],
    ctaBannerTitle: "مستعدون لرقمنة وتطوير تسيير تعاونيتكم؟",
    ctaBannerSub: "انضموا إلى التعاونيات المغربية التي تربح الوقت وتضبط حساباتها ومخزونها عبر CoopFlow.",
    ctaBannerPrimary: "ابدأ 30 يوماً مجاناً الآن",
    ctaBannerSecondary: "تسجيل الدخول",
    footerDesc: "منصة سحابية متكاملة مخصصة لتسيير التعاونيات الفلاحية، الحرفية، النسوية وتعاونيات المنتجات المجالية بالمغرب.",
    footerLinksTitle: "روابط سريعة",
    footerLegalTitle: "الإطار القانوني",
    terms: "شروط الاستخدام العامة",
    privacy: "سياسة الخصوصية وحماية المعطيات (CNDP)",
    copyright: "© 2026 CoopFlow. جميع الحقوق محفوظة.",
  },
} as const;

export function LandingPage({ locale, currentPath, plans, isLoggedIn = false }: Props) {
  const isAr = locale === "ar";
  const c = isAr ? COPY.ar : COPY.fr;
  const nf = isAr ? "ar-MA" : "fr-MA";

  return (
    <div className="min-h-dvh bg-field text-ink" dir={isAr ? "rtl" : "ltr"}>
      {/* Navigation sticky */}
      <header className="sticky top-0 z-40 border-b border-line/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href={currentPath} className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-xl bg-forest text-argan shadow-xs">
              <Sprout size={20} aria-hidden />
            </span>
            <div className="leading-tight">
              <span className="block font-display text-lg font-bold text-forest">CoopFlow</span>
              <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-gold-deep sm:block">
                {c.brandSub}
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-ink-muted md:flex" aria-label="Landing">
            <a href="#benefits" className="transition-colors hover:text-forest">{c.nav.benefits}</a>
            <a href="#modules" className="transition-colors hover:text-forest">{c.nav.modules}</a>
            <a href="#pricing" className="transition-colors hover:text-forest">{c.nav.pricing}</a>
            <a href="#steps" className="transition-colors hover:text-forest">{c.nav.steps}</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex rounded-lg border border-line bg-field p-0.5 text-xs font-medium">
              <Link
                href={currentPath}
                locale="fr"
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  locale === "fr" ? "bg-white font-bold text-forest shadow-xs" : "text-ink-muted hover:text-ink"
                }`}
              >
                FR
              </Link>
              <Link
                href={currentPath}
                locale="ar"
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  locale === "ar" ? "bg-white font-bold text-forest shadow-xs" : "text-ink-muted hover:text-ink"
                }`}
              >
                العربية
              </Link>
            </div>

            {isLoggedIn ? (
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-lg bg-canopy px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-forest sm:text-sm"
              >
                {c.ctaDashboard}
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-lg border border-line bg-white px-3.5 py-2 text-xs font-semibold text-forest transition hover:bg-canopy-soft sm:inline-flex sm:text-sm"
                >
                  {c.ctaLogin}
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-canopy px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-forest sm:px-4 sm:text-sm"
                >
                  {c.ctaStart}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-forest via-forest-2 to-olive text-white">
        <div
          className="pointer-events-none absolute -end-24 -top-24 size-96 rounded-full bg-argan/15 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-24 -start-24 size-80 rounded-full bg-canopy/40 blur-3xl"
          aria-hidden
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-argan/40 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-argan backdrop-blur-xs">
              <Sparkles size={14} aria-hidden />
              {c.heroBadge}
            </span>

            <h1
              className="mt-5 font-display text-3xl font-bold leading-tight tracking-tight !text-white sm:text-5xl"
              style={{ color: "#ffffff" }}
            >
              {c.heroTitle}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              {c.heroSub}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={isLoggedIn ? "/" : "/register"}
                className="inline-flex items-center gap-2 rounded-xl bg-argan px-6 py-3.5 text-sm font-bold text-forest shadow-md transition hover:brightness-105 sm:text-base"
              >
                {isLoggedIn ? c.ctaDashboard : c.heroPrimary}
                <ArrowRight size={18} className={isAr ? "rotate-180" : ""} aria-hidden />
              </Link>
              <a
                href="#pricing"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20 sm:text-base"
              >
                {c.heroSecondary}
              </a>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/85 sm:text-sm">
              {c.trustPoints.map((pt) => (
                <li key={pt} className="flex items-center gap-1.5">
                  <CheckCircle2 size={16} className="shrink-0 text-argan" aria-hidden />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Interactive-style App Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white/95 p-5 text-ink shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-line pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-lg bg-forest text-argan">
                    <Sprout size={16} aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-forest">{c.mock.org}</p>
                    <p className="text-[11px] text-ink-muted">{c.mock.period}</p>
                  </div>
                </div>
                <span className="rounded-full bg-canopy-soft px-2.5 py-1 text-[11px] font-semibold text-canopy">
                  Loi 112-12
                </span>
              </div>

              <div className="mt-4 rounded-xl bg-field p-4 border border-line">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-ink-muted">{c.mock.revLabel}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-canopy">
                    <TrendingUp size={13} aria-hidden />
                    {c.mock.revTrend}
                  </span>
                </div>
                <p className="mt-1 font-display text-2xl font-bold text-forest">{c.mock.revVal}</p>
                {/* Mini bar visual */}
                <div className="mt-3 flex h-12 items-end gap-1.5" aria-hidden>
                  {[38, 52, 46, 68, 74, 96].map((h, idx) => (
                    <div
                      key={idx}
                      className={`flex-1 rounded-t-md ${idx === 5 ? "bg-canopy" : "bg-canopy/25"}`}
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {[
                  [c.mock.kpi1Label, c.mock.kpi1Val],
                  [c.mock.kpi2Label, c.mock.kpi2Val],
                  [c.mock.kpi3Label, c.mock.kpi3Val],
                ].map(([lbl, val]) => (
                  <div key={lbl} className="rounded-xl border border-line bg-white p-2.5">
                    <p className="text-[11px] text-ink-muted">{lbl}</p>
                    <p className="mt-0.5 font-display text-base font-bold text-forest">{val}</p>
                  </div>
                ))}
              </div>

              <div className="mt-3 rounded-xl border border-line bg-canopy-soft/50 p-3">
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-forest">
                  <Layers size={13} aria-hidden />
                  {c.mock.flowTitle}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                  {c.mock.flowSteps.map((step, idx) => (
                    <span key={step} className="flex items-center gap-1.5">
                      <span className="rounded-md bg-white px-2 py-1 text-forest shadow-2xs border border-line/70">
                        {step}
                      </span>
                      {idx < c.mock.flowSteps.length - 1 && (
                        <span className="text-gold-deep" aria-hidden>→</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-gold-deep">
                <CheckCircle2 size={13} aria-hidden />
                {c.mock.alertText}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-gold-deep">{c.benefitsEyebrow}</p>
          <h2 className="mt-2 font-display text-2xl font-bold text-forest sm:text-4xl">{c.benefitsTitle}</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">{c.benefitsSub}</p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {c.benefits.map(({ icon: Icon, badge, title, text }) => (
            <div key={title} className="card flex flex-col p-6 transition hover:-translate-y-0.5">
              <div className="flex items-center justify-between gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-canopy-soft text-canopy">
                  <Icon size={22} aria-hidden />
                </span>
                <span className="rounded-full bg-argan-soft px-3 py-1 text-[11px] font-bold text-gold-deep">
                  {badge}
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-forest">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Modules Grid */}
      <section id="modules" className="border-y border-line bg-white py-14 lg:py-18">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-gold-deep">{c.modulesEyebrow}</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-forest sm:text-3xl">{c.modulesTitle}</h2>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {c.modules.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl border border-line bg-field/60 p-4 transition hover:bg-field">
                <span className="grid size-9 place-items-center rounded-lg bg-forest text-argan">
                  <Icon size={18} aria-hidden />
                </span>
                <h3 className="mt-3 font-semibold text-forest">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing / Plans Section */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-gold-deep">{c.pricingEyebrow}</p>
          <h2 className="mt-2 font-display text-2xl font-bold text-forest sm:text-4xl">{c.pricingTitle}</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">{c.pricingSub}</p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => {
            const featured = plan.code === "PROFESSIONAL";
            const badge = isAr ? plan.badgeAr : plan.badge;
            const features = isAr ? plan.featuresAr : plan.features;
            const monthlyEq = Math.round(plan.priceYearly / 12);

            return (
              <div
                key={plan.code}
                className={`relative flex flex-col rounded-2xl border p-6 sm:p-7 transition ${
                  featured
                    ? "border-forest bg-gradient-to-b from-forest to-forest-2 text-white shadow-xl ring-2 ring-argan lg:-translate-y-2"
                    : "border-line bg-white text-ink shadow-xs"
                }`}
              >
                {badge && (
                  <span
                    className={`absolute end-5 top-5 rounded-full px-3 py-1 text-xs font-bold ${
                      featured ? "bg-argan text-forest" : "bg-argan-soft text-gold-deep"
                    }`}
                  >
                    {badge}
                  </span>
                )}

                <h3 className={`font-display text-xl font-bold ${featured ? "text-white" : "text-forest"}`}>
                  {isAr ? plan.nameAr : plan.name}
                </h3>

                <div className="mt-4 flex items-baseline gap-2">
                  <span className={`font-display text-4xl font-extrabold ${featured ? "text-argan" : "text-canopy"}`}>
                    {plan.priceYearly.toLocaleString(nf)}
                  </span>
                  <span className={`text-sm font-medium ${featured ? "text-white/80" : "text-ink-muted"}`}>
                    {c.perYear}
                  </span>
                </div>
                <p className={`mt-1 text-xs ${featured ? "text-white/70" : "text-ink-muted"}`}>
                  {c.perMonthHint.replace("{amount}", monthlyEq.toLocaleString(nf))}
                </p>

                <div
                  className={`mt-4 flex flex-wrap gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                    featured ? "bg-white/10 text-white" : "bg-field text-forest"
                  }`}
                >
                  <span>👤 {plan.maxUsers} {c.usersLabel}</span>
                  <span>·</span>
                  <span>
                    👥 {plan.maxMembers === null ? c.unlimited : plan.maxMembers} {c.membersLabel}
                  </span>
                </div>

                <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                  {features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check
                        size={16}
                        className={`mt-0.5 shrink-0 ${featured ? "text-argan" : "text-canopy"}`}
                        aria-hidden
                      />
                      <span className={featured ? "text-white/90" : "text-ink-muted"}>{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={isLoggedIn ? "/settings/subscription" : "/register"}
                  className={`mt-7 block rounded-xl py-3 text-center text-sm font-bold transition ${
                    featured
                      ? "bg-argan text-forest hover:brightness-105"
                      : "bg-canopy text-white hover:bg-forest"
                  }`}
                >
                  {isLoggedIn ? c.ctaDashboard : c.choosePlan}
                </Link>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-center text-xs font-medium text-ink-muted sm:text-sm">
          {c.trialNote}
        </p>
      </section>

      {/* 3 Steps Onboarding */}
      <section id="steps" className="border-t border-line bg-white py-14 lg:py-18">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-gold-deep">{c.stepsEyebrow}</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-forest sm:text-3xl">{c.stepsTitle}</h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {c.steps.map((s) => (
              <div key={s.n} className="rounded-2xl border border-line bg-field p-6">
                <span className="inline-block font-display text-3xl font-extrabold text-gold-deep">{s.n}</span>
                <h3 className="mt-2 font-display text-lg font-bold text-forest">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl bg-gradient-to-br from-forest via-forest-2 to-olive p-8 text-center text-white shadow-xl sm:p-12">
          <h2
            className="mx-auto max-w-2xl font-display text-2xl font-bold !text-white sm:text-4xl"
            style={{ color: "#ffffff" }}
          >
            {c.ctaBannerTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
            {c.ctaBannerSub}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={isLoggedIn ? "/" : "/register"}
              className="inline-flex items-center gap-2 rounded-xl bg-argan px-6 py-3.5 text-sm font-bold text-forest shadow-md transition hover:brightness-105 sm:text-base"
            >
              {isLoggedIn ? c.ctaDashboard : c.ctaBannerPrimary}
              <ArrowRight size={18} className={isAr ? "rotate-180" : ""} aria-hidden />
            </Link>
            {!isLoggedIn && (
              <Link
                href="/login"
                className="rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20 sm:text-base"
              >
                {c.ctaBannerSecondary}
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line bg-white py-10 text-sm text-ink-muted">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-3 sm:px-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-forest text-argan">
                <Sprout size={16} aria-hidden />
              </span>
              <span className="font-display text-lg font-bold text-forest">CoopFlow</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed">{c.footerDesc}</p>
          </div>

          <div>
            <p className="font-semibold text-forest">{c.footerLinksTitle}</p>
            <ul className="mt-2.5 space-y-1.5 text-xs">
              <li><a href="#benefits" className="hover:text-canopy">{c.nav.benefits}</a></li>
              <li><a href="#modules" className="hover:text-canopy">{c.nav.modules}</a></li>
              <li><a href="#pricing" className="hover:text-canopy">{c.nav.pricing}</a></li>
              <li><Link href="/login" className="hover:text-canopy">{c.ctaLogin}</Link></li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-forest">{c.footerLegalTitle}</p>
            <ul className="mt-2.5 space-y-1.5 text-xs">
              <li><Link href="/terms" className="hover:text-canopy">{c.terms}</Link></li>
              <li><Link href="/privacy" className="hover:text-canopy">{c.privacy}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-6xl border-t border-line px-4 pt-6 text-center text-xs sm:px-6">
          {c.copyright}
        </div>
      </footer>
    </div>
  );
}
