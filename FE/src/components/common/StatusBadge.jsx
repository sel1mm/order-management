import { ORDER_STATUS_PRESENTATION } from '../../constants/orderStatus.js';
import './StatusBadge.css';

export default function StatusBadge({ status }) {
  const presentation = ORDER_STATUS_PRESENTATION[status];

  if (!presentation) {
    return <span className="status-badge status-badge--unknown">Không rõ trạng thái</span>;
  }

  return (
    <span className={`status-badge status-badge--${status.toLowerCase()}`}>
      {presentation.label}
    </span>
  );
}
