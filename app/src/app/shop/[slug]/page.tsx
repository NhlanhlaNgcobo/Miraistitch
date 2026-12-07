"use client";

import { Sections } from "@/components/storefront/Sections";
import { useShop } from "./shell";

export default function StoreHome() {
  const { data, theme } = useShop();
  return <Sections sections={theme.published.sections} data={data} />;
}
