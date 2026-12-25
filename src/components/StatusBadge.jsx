import { Badge } from "@/components/ui/badge";

const VARIANTS = {
  pending: "warning",
  approved: "success",
  accepted: "success",
  rejected: "default",
  cancelled: "muted",
  paid: "success",
  completed: "success",
};

export default function StatusBadge({ status }) {
  const value = String(status || "pending").toLowerCase();
  return (
    <Badge variant={VARIANTS[value] || "muted"} className="capitalize">
      {value}
    </Badge>
  );
}
