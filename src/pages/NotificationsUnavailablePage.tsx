import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';

export function NotificationsUnavailablePage() {
  return <div className="site-container app-content">
    <EmptyState title="Notifications unavailable"
      description="You can still find the latest status in your reservations."
      action={<Link to="/bookings" className="site-button site-button-primary">View my reservations</Link>} />
  </div>;
}
