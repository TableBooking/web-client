import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Bell, ChevronDown, Menu, UserRound, UtensilsCrossed, X } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { features } from '../../config';
import { defaultRoute, isWorkspaceRoute, managerNavigation } from '../../utils/navigation.ts';

interface HeroNavbarProps {
  unreadCount: number;
  onLogout: () => Promise<void>;
  surface?: 'hero' | 'app';
}

export function HeroNavbar({ unreadCount, onLogout, surface = 'hero' }: HeroNavbarProps) {
  const { pathname, state: locationState } = useLocation();
  const isHero = surface === 'hero';
  const { user, role, isAuthenticated } = useAuthStore();
  const operationalRole = role === 'STAFF' || role === 'MANAGER';
  const workspace = isWorkspaceRoute(role, pathname);
  const menu = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const account = useRef<HTMLDetailsElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const workspaceLinks = role === 'MANAGER' ? managerNavigation : [{ to: '/staff/reservations', label: 'Reservations' }];
  const publicLinks = [{ to: '/#menu', label: 'Menu' }, { to: '/#dining-spaces', label: 'Dining areas' }, { to: '/#journey', label: 'How it works' }, { to: '/#guest-reviews', label: 'Reviews' }];
  const customerLinks = [{ to: '/', label: 'Home' }, ...(isAuthenticated ? [{ to: '/bookings', label: 'My reservations' }] : [])];
  const links = workspace ? workspaceLinks : isHero ? publicLinks : customerLinks;

  useEffect(() => {
    const breakpoint = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = () => { if (breakpoint.matches) menu.current?.close(); };
    const closeAccount = (event: PointerEvent) => {
      if (!account.current?.contains(event.target as Node)) account.current?.removeAttribute('open');
    };
    breakpoint.addEventListener('change', closeOnDesktop);
    document.addEventListener('pointerdown', closeAccount);
    return () => {
      breakpoint.removeEventListener('change', closeOnDesktop);
      document.removeEventListener('pointerdown', closeAccount);
      document.body.style.removeProperty('overflow');
    };
  }, []);

  useEffect(() => {
    menu.current?.close();
    account.current?.removeAttribute('open');
  }, [pathname]);

  const closeMenus = () => { menu.current?.close(); account.current?.removeAttribute('open'); };
  const renderLink = ({ to, label }: { to: string; label: string }, mobile = false) => {
    const className = mobile ? 'hero-mobile-link' : 'hero-nav-link';
    if (to === '/bookings') {
      const active = pathname === to || (pathname.startsWith(`${to}/`) && pathname !== '/bookings/new');
      return <Link key={to} to={to} aria-current={active ? 'page' : undefined} onClick={closeMenus} className={`${className}${active ? ' nav-active' : ''}`}>{label}</Link>;
    }
    return to.includes('#') ? <a key={to} href={isHero ? to.slice(1) : to} className={className} onClick={closeMenus}>{label}</a> :
      <NavLink key={to} to={to} end={to === '/'} onClick={closeMenus} className={({ isActive }) => `${className}${isActive ? ' nav-active' : ''}`}>{label}</NavLink>;
  };
  const customerAction = { to: isHero && isAuthenticated ? '/bookings' : '/bookings/new', label: isHero && isAuthenticated ? 'My reservations' : 'Request a table' };
  const accountLinks = <>
    <Link to="/account" onClick={closeMenus} className="hero-dropdown-link">Account details</Link>
    {features.notifications && <Link to="/notifications/preferences" onClick={closeMenus} className="hero-dropdown-link">Notification preferences</Link>}
    <button type="button" onClick={() => { closeMenus(); void onLogout(); }} className="hero-dropdown-link w-full text-left">Sign out</button>
  </>;

  return (
    <header className={`hero-nav relative z-20 w-full px-6 py-4 lg:px-[60px] xl:px-[120px] ${isHero ? '' : 'app-navbar'}`} lang="en">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
        <Link to={workspace ? defaultRoute(role) : '/'} aria-label={workspace ? 'GourmetTable workspace' : 'GourmetTable home'} className="hero-brand flex shrink-0 items-center gap-2.5">
          <UtensilsCrossed className="h-8 w-8" strokeWidth={1.6} aria-hidden="true" />
          <span className="text-xl font-semibold tracking-[-0.03em]">GourmetTable</span>
        </Link>
        {workspace ? <div className="mr-auto hidden items-center gap-6 lg:flex">
          <span className="workspace-caption">{role === 'MANAGER' ? 'Manager workspace' : 'Staff workspace'}</span>
          {role === 'STAFF' && renderLink(workspaceLinks[0])}
        </div> : <nav aria-label="Main navigation" className="mr-auto hidden items-center gap-5 lg:flex xl:ml-6">{links.map(link => renderLink(link))}</nav>}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {isAuthenticated ? <>
            {workspace ? <Link to="/" className="hero-nav-link mr-2">Visit website</Link> : operationalRole ? <Link to={defaultRoute(role)} className="hero-button hero-button-primary">Open workspace</Link> : <Link to={customerAction.to} className="hero-button hero-button-primary">{customerAction.label}</Link>}
            {features.notifications && <Link to="/notifications" className="hero-icon-button relative" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}><Bell className="h-5 w-5" aria-hidden="true" />{unreadCount > 0 && <span className="hero-unread">{unreadCount > 9 ? '9+' : unreadCount}</span>}</Link>}
            <details ref={account} className="hero-account relative" onKeyDown={event => {
              if (event.key === 'Escape') { account.current?.removeAttribute('open'); account.current?.querySelector('summary')?.focus(); }
            }}>
              <summary aria-label="Account menu" className="hero-account-trigger flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-3">
                <UserRound className="h-5 w-5" aria-hidden="true" /><span className="hidden max-w-32 truncate text-sm xl:block">{user?.fullName || 'Account'}</span><ChevronDown className="h-3 w-3" aria-hidden="true" />
              </summary>
              <div className="hero-dropdown absolute right-0 top-full mt-3 w-60 rounded-xl p-2">{accountLinks}</div>
            </details>
          </> : <>
            {pathname !== '/login' && <Link to="/login" state={locationState} className="hero-button hero-button-white">Sign in</Link>}
            {pathname !== '/register' && <Link to="/register" state={locationState} className="hero-button hero-button-primary">Create account</Link>}
          </>}
        </div>
        <button ref={menuButton} type="button" className="hero-icon-button hero-menu-toggle" aria-label="Open navigation menu" aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls="hero-mobile-menu" onClick={() => { menu.current?.showModal(); setMenuOpen(true); document.body.style.overflow = 'hidden'; }}><Menu className="h-6 w-6" aria-hidden="true" /></button>
      </div>
      {workspace && role === 'MANAGER' && <nav aria-label="Workspace navigation" className="workspace-tabs mx-auto mt-3 hidden max-w-[1440px] items-center gap-1 lg:flex">{workspaceLinks.map(link => renderLink(link))}</nav>}
      <dialog ref={menu} id="hero-mobile-menu" aria-labelledby="hero-menu-title" className="hero-mobile-menu" onClose={() => { setMenuOpen(false); document.body.style.removeProperty('overflow'); menuButton.current?.focus({ preventScroll: true }); }}>
        <div className="flex items-center justify-between px-6 py-4"><span id="hero-menu-title" className="text-xl font-semibold">{workspace ? 'Workspace' : 'GourmetTable'}</span><button type="button" onClick={closeMenus} className="hero-icon-button" aria-label="Close navigation menu" autoFocus><X className="h-6 w-6" aria-hidden="true" /></button></div>
        <nav aria-label="Mobile navigation" className="flex flex-col gap-1 px-6 pb-8 pt-5">
          {links.map(link => renderLink(link, true))}
          <div className="mt-5 border-t border-current/20 pt-5">
            {workspace ? <Link to="/" onClick={closeMenus} className="hero-mobile-link">Visit website</Link> : operationalRole ? <Link to={defaultRoute(role)} onClick={closeMenus} className="hero-mobile-link">Open workspace</Link> : <Link to="/bookings/new" onClick={closeMenus} className="hero-mobile-link">Request a table</Link>}
            {!workspace && isHero && isAuthenticated && !operationalRole && <Link to="/bookings" onClick={closeMenus} className="hero-mobile-link">My reservations</Link>}
            {isAuthenticated ? <>
              <Link to="/account" onClick={closeMenus} className="hero-mobile-link">Account details</Link>
              {features.notifications && <><Link to="/notifications" onClick={closeMenus} className="hero-mobile-link">Notifications{unreadCount ? ` (${unreadCount})` : ''}</Link><Link to="/notifications/preferences" onClick={closeMenus} className="hero-mobile-link">Notification preferences</Link></>}
              <button type="button" onClick={() => { closeMenus(); void onLogout(); }} className="hero-mobile-link w-full text-left">Sign out</button>
            </> : <div className="mt-5 flex flex-col gap-3"><Link to="/login" state={locationState} onClick={closeMenus} className="hero-button hero-button-white">Sign in</Link><Link to="/register" state={locationState} onClick={closeMenus} className="hero-button hero-button-primary">Create account</Link></div>}
          </div>
        </nav>
      </dialog>
    </header>
  );
}
