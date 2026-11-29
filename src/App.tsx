import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';

// Layout
import { AppLayout } from './components/layout/AppLayout';

// Route Guards
import { ProtectedRoute } from './components/guards/ProtectedRoute';
import { RoleGuard } from './components/guards/RoleGuard';

// Pages
import { HomePage } from './pages/public/HomePage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ProfilePage } from './pages/auth/ProfilePage';

import { CreateBookingPage } from './pages/customer/CreateBookingPage';
import { MyBookingsPage } from './pages/customer/MyBookingsPage';
import { BookingDetailPage } from './pages/customer/BookingDetailPage';

import { ReservationsPage } from './pages/staff/ReservationsPage';
import { StaffReservationDetailPage } from './pages/staff/StaffReservationDetailPage';

import { DashboardPage } from './pages/manager/DashboardPage';
import { StatisticsPage } from './pages/manager/StatisticsPage';
import { TablesManagementPage } from './pages/manager/TablesManagementPage';
import { AreasManagementPage } from './pages/manager/AreasManagementPage';
import { SlotsManagementPage } from './pages/manager/SlotsManagementPage';
import { StaffManagementPage } from './pages/manager/StaffManagementPage';

import { NotificationsPage } from './pages/notifications/NotificationsPage';
import { NotificationPreferencesPage } from './pages/notifications/NotificationPreferencesPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { features } from './config';
import { NotificationsUnavailablePage } from './pages/NotificationsUnavailablePage';

export function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Authenticated user routes (Customer, Staff, Manager) */}
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings/new"
            element={
              <ProtectedRoute>
                <CreateBookingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings/:id"
            element={
              <ProtectedRoute>
                <BookingDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                {features.notifications ? <NotificationsPage /> : <NotificationsUnavailablePage />}
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications/preferences"
            element={
              <ProtectedRoute>
                {features.notifications ? <NotificationPreferencesPage /> : <NotificationsUnavailablePage />}
              </ProtectedRoute>
            }
          />

          {/* Staff & Manager routes */}
          <Route
            path="/staff/reservations"
            element={
              <ProtectedRoute>
                <RoleGuard allowedRoles={['STAFF', 'MANAGER']}>
                  <ReservationsPage />
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/reservations/:id"
            element={
              <ProtectedRoute>
                <RoleGuard allowedRoles={['STAFF', 'MANAGER']}>
                  <StaffReservationDetailPage />
                </RoleGuard>
              </ProtectedRoute>
            }
          />

          {/* Manager Only routes */}
          <Route
            path="/manager/statistics"
            element={
              <ProtectedRoute>
                <RoleGuard allowedRoles={['MANAGER']}>
                  <StatisticsPage />
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/dashboard"
            element={
              <ProtectedRoute>
                <RoleGuard allowedRoles={['MANAGER']}>
                  <DashboardPage />
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/tables"
            element={
              <ProtectedRoute>
                <RoleGuard allowedRoles={['MANAGER']}>
                  <TablesManagementPage />
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/areas"
            element={
              <ProtectedRoute>
                <RoleGuard allowedRoles={['MANAGER']}>
                  <AreasManagementPage />
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/slots"
            element={
              <ProtectedRoute>
                <RoleGuard allowedRoles={['MANAGER']}>
                  <SlotsManagementPage />
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/staff"
            element={
              <ProtectedRoute>
                <RoleGuard allowedRoles={['MANAGER']}>
                  <StaffManagementPage />
                </RoleGuard>
              </ProtectedRoute>
            }
          />

          {/* 404 Catch All */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
