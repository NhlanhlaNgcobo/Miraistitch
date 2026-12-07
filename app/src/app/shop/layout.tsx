import { DemoProvider, Toasts } from "@/lib/demo/store";
import "@/components/storefront/storefront.css";

export default function ShopRoot({ children }: { children: React.ReactNode }) {
  return (
    <DemoProvider>
      {children}
      <Toasts />
    </DemoProvider>
  );
}
