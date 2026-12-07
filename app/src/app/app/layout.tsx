import type { Metadata } from "next";
import { DemoProvider, Toasts } from "@/lib/demo/store";
import "./workspace.css";

export const metadata: Metadata = {
  title: "Workspace · Mirai-Stitch",
  robots: { index: false, follow: false },
};

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <DemoProvider>
      {children}
      <Toasts />
    </DemoProvider>
  );
}
