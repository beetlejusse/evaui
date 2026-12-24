import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Overview } from "@/components/dashboard/overview";

export default function DashboardPage() {
  return (
    <DashboardShell>
      <Overview />
    </DashboardShell>
  );
}
