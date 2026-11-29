import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { devApi } from '../../api/dev';
import { toast } from '../../stores/toastStore';
import { Modal } from '../ui/Modal';
import { ArchitectureModal } from './ArchitectureModal';
import {
  Sparkles,
  RotateCcw,
  HeartPulse,
  Server,
  HelpCircle,
  ShieldCheck,
  Cpu,
  Network,
} from 'lucide-react';
import type { Role } from '../../types';

export const DemoBar: React.FC = () => {
  const { role, quickLogin, isLoading, user } = useAuthStore();
  const [isResetting, setIsResetting] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isArchOpen, setIsArchOpen] = useState(false);

  const handleSwitch = async (targetRole: Role) => {
    try {
      await quickLogin(targetRole);
      toast.info(`Switched to ${targetRole}`);
    } catch (err: any) {
      toast.error(err.message || "Unable to switch accounts. Please try again.");
    }
  };

  const handleResetMock = async () => {
    setIsResetting(true);
    try {
      await devApi.resetMock();
      toast.success("Demo data reset.");
      window.location.reload();
    } catch {
      toast.error("Unable to reset demo data.");
    } finally {
      setIsResetting(false);
    }
  };

  const handleCheckHealth = async () => {
    try {
      const data = await devApi.getHealth();
      toast.success(`Gateway/Mock Health: OK (${data.mode || 'live'})`);
    } catch {
      toast.error("The Gateway or mock API is unavailable. Check that the local services are running.");
    }
  };

  return (
    <>
      <div className="bg-white/95 backdrop-blur-md text-ink-700 text-xs py-1.5 px-4 sm:px-8 flex flex-wrap items-center justify-between gap-2 border-b border-brand-100 shadow-2xs">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 font-bold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full border border-brand-200">
            <Sparkles className="w-3 h-3 text-brand-600" />
            EDA AND STATE MACHINE DEMO
          </span>
          <span className="hidden md:inline text-ink-500">
            Signed in as: <strong className="text-ink-900">{user?.fullName || "Visitor"}</strong>{' '}
            {role && (
              <span className="ml-1 text-[11px] px-2 py-0.5 rounded bg-brand-100/70 text-brand-800 font-mono font-semibold">
                {role}
              </span>
            )}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-ink-400 hidden sm:inline mr-1 text-[11px] font-medium">Switch role:</span>
          <button
            onClick={() => handleSwitch('CUSTOMER')}
            disabled={isLoading || role === 'CUSTOMER'}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              role === 'CUSTOMER'
                ? 'bg-brand-600 text-white shadow-2xs'
                : 'bg-ink-100 text-ink-600 hover:bg-ink-200'
            }`}
            title="guest@example.test / Demo123!"
          >
            Customer
          </button>
          <button
            onClick={() => handleSwitch('STAFF')}
            disabled={isLoading || role === 'STAFF'}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              role === 'STAFF'
                ? 'bg-brand-600 text-white shadow-2xs'
                : 'bg-ink-100 text-ink-600 hover:bg-ink-200'
            }`}
            title="staff@example.test / Demo123!"
          >
            Staff
          </button>
          <button
            onClick={() => handleSwitch('MANAGER')}
            disabled={isLoading || role === 'MANAGER'}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              role === 'MANAGER'
                ? 'bg-brand-600 text-white shadow-2xs'
                : 'bg-ink-100 text-ink-600 hover:bg-ink-200'
            }`}
            title="manager@example.test / Demo123! or DemoManager123!"
          >
            Manager
          </button>

          <div className="h-4 w-[1px] bg-ink-200 mx-1 hidden sm:block" />

          <button
            onClick={() => setIsGuideOpen(true)}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-ink-100 hover:bg-brand-50 text-ink-600 hover:text-brand-700 transition"
            title="View the reservation and outage test flows"
          >
            <HelpCircle className="w-3.5 h-3.5 text-brand-600" />
            <span className="hidden sm:inline">Test flows</span>
          </button>

          <button
            onClick={() => setIsArchOpen(true)}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-ink-100 hover:bg-brand-50 text-ink-600 hover:text-brand-700 transition"
            title="View the service architecture and health status"
          >
            <Network className="w-3.5 h-3.5 text-brand-600" />
            <span className="hidden sm:inline">Architecture</span>
          </button>

          <button
            onClick={handleResetMock}
            disabled={isResetting}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-ink-100 hover:bg-rose-50 text-ink-600 hover:text-rose-600 transition"
            title="Reset the mock database to its initial state"
          >
            <RotateCcw className={`w-3 h-3 ${isResetting ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Reset Mock</span>
          </button>

          <button
            onClick={handleCheckHealth}
            className="p-1 rounded-lg bg-ink-100 hover:bg-ink-200 text-ink-600 hover:text-emerald-600 transition"
            title="Check the Gateway or mock API connection"
          >
            <HeartPulse className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Test Guide Modal */}
      <Modal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        title="Acceptance and outage testing"
        description="Reservation flows and RabbitMQ outage recovery checks"
        maxWidth="lg"
      >
        <div className="space-y-4 text-xs text-ink-700">
          <div className="p-3.5 rounded-xl bg-brand-50 border border-brand-200 text-brand-900 space-y-1">
            <h4 className="font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-brand-700" /> End-to-end flow:
            </h4>
            <p>1. Select <strong>Customer</strong> → Choose lunch or dinner and 1–12 guests → Send the request (202 QUEUED → REQUESTED v1).</p>
            <p>2. Select <strong>Staff</strong> → Open Reservations → Select a request → Choose <strong>Confirm reservation</strong> and assign a suitable table → CONFIRMED v2.</p>
            <p>3. When the guests arrive, select <strong>Check-in</strong> (CHECKED_IN v3) → <strong>Seat guests</strong> (SEATED v4) → After the meal, select <strong>Complete</strong> (COMPLETED v5).</p>
            <p>4. Open <strong>Timeline</strong> at any stage to inspect the reservation’s event history.</p>
          </div>

          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 space-y-1">
            <h4 className="font-bold flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-sky-700" /> Notification outage test:
            </h4>
            <p className="font-mono text-[11px] bg-sky-100/70 p-2 rounded">
              docker compose stop notification
            </p>
            <p>• Stop the notification service. Customers can still request reservations and staff can still confirm them.</p>
            <p>• Open RabbitMQ Management (<code>http://localhost:15672</code>): Queue <code>notification.lifecycle.q</code> retains pending messages.</p>
            <p className="font-mono text-[11px] bg-sky-100/70 p-2 rounded">
              docker compose start notification
            </p>
            <p>• Restart notifications. The service processes the backlog and delivers email to Mailpit (<code>http://localhost:8025</code>).</p>
          </div>

          <div className="p-3.5 rounded-xl bg-ink-50 border border-ink-200 space-y-1">
            <h4 className="font-bold text-ink-900">Table conflicts and duplicate requests:</h4>
            <p>• If two staff members assign the same table and dining time, one succeeds and the other receives <strong>409 TABLE_CONFLICT</strong>.</p>
            <p>• Header <code>Idempotency-Key</code> is generated for each reservation request to prevent duplicate submissions.</p>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={() => setIsGuideOpen(false)}
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition"
            >
              Got it
            </button>
          </div>
        </div>
      </Modal>

      {/* Microservices Architecture Diagram Modal */}
      <ArchitectureModal
        isOpen={isArchOpen}
        onClose={() => setIsArchOpen(false)}
      />
    </>
  );
};
