import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { notificationsApi, NOTIFICATIONS_CHANGED } from '../../api/notifications';
import { features } from '../../config';
import { HeroNavbar } from './HeroNavbar';
import '../home/hero.css';

export function Navbar({ variant = 'default' }: { variant?: 'default' | 'hero' }) {
  const { isAuthenticated, logout } = useAuthStore();
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || !features.notifications) return;
    let live = true;
    const fetchUnread = async () => {
      try {
        const data = await notificationsApi.getUnreadCount();
        if (live) setUnreadCount(data.unreadCount || 0);
      } catch { /* The notifications page provides the recoverable error state. */ }
    };
    void fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    window.addEventListener(NOTIFICATIONS_CHANGED, fetchUnread);
    return () => {
      live = false;
      clearInterval(interval);
      window.removeEventListener(NOTIFICATIONS_CHANGED, fetchUnread);
    };
  }, [isAuthenticated]);

  const handleLogout = async () => {
    await logout();
    setUnreadCount(0);
    navigate('/login');
  };

  return <HeroNavbar surface={variant === 'hero' ? 'hero' : 'app'} unreadCount={isAuthenticated ? unreadCount : 0} onLogout={handleLogout} />;
}
