import { Suspense } from "react";
import { Shell } from "@/components/demo/Shell";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell>
      <Suspense>{children}</Suspense>
    </Shell>
  );
}
