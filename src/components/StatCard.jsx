import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";

export default function StatCard({ icon: Icon, label, value, sub, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
    >
      <Card>
        <CardContent className="flex items-center gap-4 pt-6">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-white">
            <Icon className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="text-2xl font-extrabold leading-none">{value}</p>
            <p className="mt-1 truncate text-sm text-stone-500 dark:text-stone-400">{label}</p>
            {sub && <p className="mt-0.5 text-xs text-stone-400">{sub}</p>}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
