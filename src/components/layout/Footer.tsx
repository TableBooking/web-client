import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, UtensilsCrossed } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { defaultRoute, isWorkspaceRoute } from '../../utils/navigation.ts';

const year = new Date().getFullYear();

export function Footer({ compact = false }: { compact?: boolean }) {
  const role = useAuthStore(state => state.role);
  const workspace = isWorkspaceRoute(role, useLocation().pathname);
  if (compact) return (
    <footer className="site-app-footer">
      <div className="site-container flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">
        <Link to={workspace ? defaultRoute(role) : '/'} className="inline-flex items-center gap-2 font-ui text-sm font-semibold text-white"><UtensilsCrossed className="h-5 w-5" aria-hidden="true" />GourmetTable</Link>
        <nav aria-label="Support links" className="flex flex-wrap gap-x-6 gap-y-1 font-ui text-xs">
          {workspace ? <><Link to="/" className="inline-flex min-h-11 items-center">Visit website</Link><Link to="/account" className="inline-flex min-h-11 items-center">Account details</Link></> : <><a href="/#dining-spaces" className="inline-flex min-h-11 items-center">Restaurant information</a><Link to="/bookings" className="inline-flex min-h-11 items-center">My reservations</Link></>}
          <span className="inline-flex min-h-11 items-center text-ink-300">© {year} GourmetTable</span>
        </nav>
      </div>
    </footer>
  );
  return (
    <footer id="contact" className="site-footer">
      <div className="site-container">
        <div className="grid gap-12 border-b border-white/15 pb-12 lg:grid-cols-[1.5fr_1fr] lg:gap-24">
          <div>
            <Link to="/" className="mb-8 inline-flex items-center gap-2.5 font-ui text-lg font-semibold text-white">
              <UtensilsCrossed className="h-7 w-7" aria-hidden="true" /> GourmetTable
            </Link>
            <h2 className="site-title">A place for<br />good company</h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-200">Plan your next meal and make time for the people who matter.</p>
            <Link to="/bookings/new" className="site-button site-button-primary mt-7">Request a table <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-8 pt-2 lg:pt-8">
            <div>
              <h3 className="mb-4 font-ui text-sm font-semibold text-white">Explore</h3>
              <nav aria-label="Explore the restaurant" className="site-footer-nav">
                <a href="/#availability">Check availability</a>
                <a href="/#menu">From the kitchen</a>
                <a href="/#dining-spaces">Dining areas</a>
                <a href="/#guest-reviews">Reviews</a>
              </nav>
            </div>
            <div>
              <h3 className="mb-4 font-ui text-sm font-semibold text-white">Your visit</h3>
              <nav aria-label="Account and support" className="site-footer-nav">
                <Link to="/account">Your account</Link>
                <Link to="/bookings">My reservations</Link>
                <Link to="/notifications">Notifications</Link>
                <Link to="/notifications/preferences">Notification preferences</Link>
              </nav>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-3 pt-6 font-ui text-xs text-ink-300 sm:flex-row">
          <p>© {year} GourmetTable. Restaurant reservations.</p>
          <p>Illustrative food and dining photos: <a href="https://unsplash.com/photos/a-plate-of-food-with-a-lobster-on-it-L0R8ZiEltxI" target="_blank" rel="noreferrer">Unsplash</a>.</p>
        </div>
      </div>
    </footer>
  );
}
