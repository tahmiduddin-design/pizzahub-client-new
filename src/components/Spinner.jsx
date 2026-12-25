import { Loader2 } from "lucide-react";

export default function Spinner({ label = "Loading..." }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-stone-500 dark:text-stone-400">
      <Loader2 className="h-6 w-6 animate-spin text-red-600" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
