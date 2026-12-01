import { getTranslations } from "next-intl/server";
import { Tabs } from "@/components/ui/tabs";

export async function StockTabs({ current, month }: { current: "overview" | "movements" | "inventories"; month?: string }) {
  const t = await getTranslations("stock.tabs");
  const qs = month ? `?month=${encodeURIComponent(month)}` : "";
  return (
    <Tabs
      current={current}
      items={[
        { key: "overview", href: `/stock${qs}`, label: t("overview") },
        { key: "movements", href: `/stock/movements${qs}`, label: t("movements") },
        { key: "inventories", href: `/stock/inventories${qs}`, label: t("inventories") },
      ]}
    />
  );
}
