import DashboardGuard from "@/components/DashboardGuard";

export default function VendorDashboardLayout({ children }) {
  return <DashboardGuard role="vendor">{children}</DashboardGuard>;
}
