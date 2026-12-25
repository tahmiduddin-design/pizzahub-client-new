import DashboardGuard from "@/components/DashboardGuard";

export default function AdminDashboardLayout({ children }) {
  return <DashboardGuard role="admin">{children}</DashboardGuard>;
}
