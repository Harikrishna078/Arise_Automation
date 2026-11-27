import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';
import { TrendIndicator } from '@/components/common/TrendIndicator';

interface KpiCardProps {
  label: string;
  value: string | number;
  accent?: 'passed' | 'failed' | 'skipped' | 'running' | 'default';
  trend?: number;
  index?: number;
}

const accentBorder: Record<NonNullable<KpiCardProps['accent']>, string> = {
  passed: 'border-l-status-passed',
  failed: 'border-l-status-failed',
  skipped: 'border-l-status-skipped',
  running: 'border-l-status-running',
  default: 'border-l-primary',
};

export function KpiCard({ label, value, accent = 'default', trend, index = 0 }: KpiCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={cn(
        'rounded-lg border border-border bg-card p-4 shadow-sm border-l-4',
        accentBorder[accent],
      )}
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="mt-1 flex items-end justify-between">
        <p className="text-2xl font-bold text-foreground">{value}</p>
        {trend !== undefined && <TrendIndicator value={trend} />}
      </div>
    </motion.div>
  );
}
