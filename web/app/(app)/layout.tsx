import { Suspense } from "react";
import Sidebar from "../components/Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell pb-16 md:pb-0">
      <Suspense fallback={null}>
        <Sidebar />
      </Suspense>
      <main className="app-main">{children}</main>
    </div>
  );
}