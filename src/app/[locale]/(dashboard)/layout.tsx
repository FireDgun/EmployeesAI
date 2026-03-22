import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { Providers } from "@/components/providers";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Providers>
      <div className="min-h-screen bg-background">
        <Sidebar />
        <div className="me-64">
          <Topbar />
          <main className="p-6">{children}</main>
        </div>
      </div>
    </Providers>
  );
}
