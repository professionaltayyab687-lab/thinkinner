import { StatusBadge } from '@/components/shared/status-badge';
import { VERIFICATION_LABEL, VERIFICATION_TONE } from '@/features/professionals/lib/labels';
import type { VerificationStatus } from '@/features/professionals/types';

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  return <StatusBadge tone={VERIFICATION_TONE[status]}>{VERIFICATION_LABEL[status]}</StatusBadge>;
}
