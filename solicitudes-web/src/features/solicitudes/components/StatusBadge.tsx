import type { Status } from '../types';
import { ESTADOS_CONFIG } from '../types';

interface Props {
  status: Status;
}

export function StatusBadge({ status }: Props) {
  const { label, badge } = ESTADOS_CONFIG[status];
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded ${badge}`}>
      {label}
    </span>
  );
}
