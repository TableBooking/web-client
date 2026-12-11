import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { DemoBar } from './DemoBar';
import { features } from '../../config';
import { ToastContainer } from '../ui/ToastContainer';
import { useAuthStore } from '../../stores/authStore';
import { isWorkspaceRoute } from '../../utils/navigation';

export const AppLayout: React.FC = () => {
  const { pathname } = useLocation();
  const role = useAuthStore(state => state.role);
  const isHome = pathname === '/';
  const workspace = isWorkspaceRoute(role, pathname);
  return (
    <div className={`site-shell${workspace ? ' workspace-shell' : ''}`}>
      {features.mock && <DemoBar />}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-6 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-slate-900">Skip to main content</a>
      {isHome ? <div className="absolute inset-x-0 top-0 z-20"><Navbar variant="hero" /></div> : <Navbar />}
      <main id="main-content" className={`site-main ${isHome ? 'home-page' : 'app-page'}`} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer compact={!isHome} />
      <ToastContainer />
    </div>
  );
};
