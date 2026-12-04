import { StatusBadge } from '@/components/shared/status-badge';
import { usePendingProfessionalCount } from '@/features/professionals/api/professionals';

/** Number of profiles waiting for review; nothing when there are none or it is unknown. */
export function PendingCountBadge() {
  const { data } = usePendingProfessionalCount();
  if (!data || data.count === 0) return null;
  return (
    <StatusBadge tone="warning" className="ms-auto">
      {data.count}
      <span className="sr-only"> pending review</span>
    </StatusBadge>
  );
}
