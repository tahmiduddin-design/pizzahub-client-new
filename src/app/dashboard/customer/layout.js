import DashboardGuard from "@/components/DashboardGuard";

export default function CustomerDashboardLayout({ children }) {
  return <DashboardGuard role="customer">{children}</DashboardGuard>;
}
