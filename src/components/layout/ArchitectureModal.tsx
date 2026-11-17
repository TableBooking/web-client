import React, { useState, useEffect } from 'react';
import { devApi, ServiceStatus } from '../../api/dev';
import { Modal } from '../ui/Modal';
import {
  Server,
  Database,
  Layers,
  ArrowDown,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Radio,
  Cpu,
  Mail,
  Zap,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const INITIAL_SERVICES: ServiceStatus[] = [
  {
    id: 'gateway',
    name: 'API Gateway (Nginx)',
    endpoint: '/health',
    database: 'N/A (Reverse Proxy)',
    status: 'CHECKING',
  },
  {
    id: 'auth',
    name: 'Auth Service',
    endpoint: '/auth/health',
    database: 'Auth DB (auth_db)',
    status: 'CHECKING',
  },
  {
    id: 'booking',
    name: 'Booking Service',
    endpoint: '/bookings/health',
    database: 'Booking DB (booking_db)',
    status: 'CHECKING',
  },
  {
    id: 'operations',
    name: 'Restaurant Operations Service',
    endpoint: '/operations/health',
    database: 'Operations DB (operations_db)',
    status: 'CHECKING',
  },
  {
    id: 'tracking',
    name: 'Tracking Service',
    endpoint: '/tracking/health',
    database: 'Tracking DB (tracking_db)',
    status: 'CHECKING',
  },
  {
    id: 'notification',
    name: 'Notification Service',
    endpoint: '/notifications/health',
    database: 'Notification DB (notification_db)',
    status: 'CHECKING',
  },
];

export const ArchitectureModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [services, setServices] = useState<ServiceStatus[]>(INITIAL_SERVICES);
  const [isChecking, setIsChecking] = useState<boolean>(false);

  const checkAll = async () => {
    setIsChecking(true);
    const updated = await Promise.all(
      INITIAL_SERVICES.map(async (svc) => {
        const res = await devApi.checkService(svc.endpoint);
        return {
          ...svc,
          status: res.ok ? ('UP' as const) : ('DOWN' as const),
          latencyMs: res.latencyMs,
          info: res.data,
        };
      })
    );
    setServices(updated);
    setIsChecking(false);
  };

  useEffect(() => {
    if (isOpen) {
      checkAll();
    }
  }, [isOpen]);

  const getSvc = (id: string) => services.find((s) => s.id === id);

  const renderStatusBadge = (svc?: ServiceStatus) => {
    if (!svc) return null;
    if (svc.status === 'CHECKING') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 border border-amber-300">
          <RefreshCw className="w-2.5 h-2.5 animate-spin" /> checking
        </span>
      );
    }
    if (svc.status === 'UP') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 border border-emerald-300">
          <CheckCircle2 className="w-2.5 h-2.5" /> UP ({svc.latencyMs}ms)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600 border border-rose-300">
        <XCircle className="w-2.5 h-2.5" /> DOWN
      </span>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Sơ Đồ Kiến Trúc Hệ Thống (EDA & Microservices)"
      description="Mô hình Hướng 2 Event-Driven Architecture, Database-per-service & State Machine"
      maxWidth="xl"
    >
      <div className="space-y-6 text-xs text-slate-700">
        {/* Controls & Quick links */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-blue-50/70 text-slate-800 rounded-2xl border border-blue-200/80 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="font-semibold text-slate-800">Trạng thái hạ tầng trực tiếp</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={checkAll}
              disabled={isChecking}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200 shadow-xs transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
              Ping toàn bộ Services
            </button>
            <a
              href="http://localhost:15672"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shadow-xs transition"
              title="RabbitMQ Management UI"
            >
              <Radio className="w-3.5 h-3.5" /> RabbitMQ :15672 <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="http://localhost:8025"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-xs transition"
              title="Mailpit Webmail"
            >
              <Mail className="w-3.5 h-3.5" /> Mailpit :8025 <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Visual Architecture Diagram Matching User Image */}
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 text-white shadow-md select-none overflow-x-auto">
          <div className="min-w-[650px] space-y-6">
            {/* Level 1: Frontend */}
            <div className="flex justify-center">
              <div className="w-72 bg-slate-800/90 border border-blue-500/50 rounded-2xl p-3 shadow-lg flex flex-col items-center gap-1 text-center">
                <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
                  <Layers className="w-4 h-4" />
                  Frontend — React + TypeScript
                </div>
                <div className="text-[11px] text-slate-300 font-mono">
                  Port :5173 (Vite Dev) / :80 (Nginx Web)
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/60 mt-0.5">
                  <CheckCircle2 className="w-2.5 h-2.5" /> Active Client
                </span>
              </div>
            </div>

            {/* Arrow Down */}
            <div className="flex justify-center -my-2 text-blue-400">
              <ArrowDown className="w-6 h-6 animate-bounce" />
            </div>

            {/* Level 2: API Gateway */}
            <div className="flex justify-center">
              <div className="w-80 bg-slate-800/90 border border-indigo-500/40 rounded-2xl p-3.5 shadow-lg flex flex-col items-center gap-1 text-center">
                <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                  <Server className="w-4 h-4" />
                  API Gateway — Nginx
                </div>
                <div className="text-[11px] text-slate-300 font-mono">
                  Port :8080 • Reverse Proxy & Path Routing
                </div>
                {renderStatusBadge(getSvc('gateway'))}
              </div>
            </div>

            {/* Arrow Connectors to Services */}
            <div className="relative h-6">
              <div className="absolute top-0 left-12 right-12 h-3 border-t-2 border-l-2 border-r-2 border-slate-700 rounded-t-lg" />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 border-l-2 border-slate-700" />
              <div className="absolute top-0 left-[28%] h-6 border-l-2 border-slate-700" />
              <div className="absolute top-0 left-[72%] h-6 border-l-2 border-slate-700" />
            </div>

            {/* Level 3: 5 Microservices Grid */}
            <div className="grid grid-cols-5 gap-3">
              {/* 1. Auth */}
              <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-3 flex flex-col justify-between gap-2">
                <div>
                  <div className="font-bold text-xs text-sky-400">Auth Service</div>
                  <div className="text-[10px] text-slate-300">RS256 JWT, Refresh, RBAC</div>
                </div>
                <div className="space-y-1.5 pt-1 border-t border-slate-700/80">
                  {renderStatusBadge(getSvc('auth'))}
                  <div className="flex items-center gap-1 text-[10px] text-slate-300 bg-slate-900 p-1.5 rounded-lg border border-slate-700">
                    <Database className="w-3 h-3 text-sky-400" />
                    <span>Auth DB</span>
                  </div>
                </div>
              </div>

              {/* 2. Booking */}
              <div className="bg-slate-800/90 border border-blue-500/40 rounded-2xl p-3 flex flex-col justify-between gap-2">
                <div>
                  <div className="font-bold text-xs text-blue-400">Booking Service</div>
                  <div className="text-[10px] text-slate-300">Idempotency, 202 QUEUED</div>
                </div>
                <div className="space-y-1.5 pt-1 border-t border-slate-700/80">
                  {renderStatusBadge(getSvc('booking'))}
                  <div className="flex items-center gap-1 text-[10px] text-slate-300 bg-slate-900 p-1.5 rounded-lg border border-slate-700">
                    <Database className="w-3 h-3 text-blue-400" />
                    <span>Booking DB</span>
                  </div>
                </div>
              </div>

              {/* 3. Operations */}
              <div className="bg-slate-800/90 border border-indigo-500/40 rounded-2xl p-3 flex flex-col justify-between gap-2">
                <div>
                  <div className="font-bold text-xs text-indigo-400">Operations Service</div>
                  <div className="text-[10px] text-slate-300">State Machine, Table Alloc</div>
                </div>
                <div className="space-y-1.5 pt-1 border-t border-slate-700/80">
                  {renderStatusBadge(getSvc('operations'))}
                  <div className="flex items-center gap-1 text-[10px] text-slate-300 bg-slate-900 p-1.5 rounded-lg border border-slate-700">
                    <Database className="w-3 h-3 text-indigo-400" />
                    <span>Operations DB</span>
                  </div>
                </div>
              </div>

              {/* 4. Tracking */}
              <div className="bg-slate-800/90 border border-teal-500/40 rounded-2xl p-3 flex flex-col justify-between gap-2">
                <div>
                  <div className="font-bold text-xs text-teal-400">Tracking Service</div>
                  <div className="text-[10px] text-slate-300">Append Timeline, Gap Detect</div>
                </div>
                <div className="space-y-1.5 pt-1 border-t border-slate-700/80">
                  {renderStatusBadge(getSvc('tracking'))}
                  <div className="flex items-center gap-1 text-[10px] text-slate-300 bg-slate-900 p-1.5 rounded-lg border border-slate-700">
                    <Database className="w-3 h-3 text-teal-400" />
                    <span>Tracking DB</span>
                  </div>
                </div>
              </div>

              {/* 5. Notification */}
              <div className="bg-slate-800/90 border border-purple-500/40 rounded-2xl p-3 flex flex-col justify-between gap-2">
                <div>
                  <div className="font-bold text-xs text-purple-400">Notification Service</div>
                  <div className="text-[10px] text-slate-300">Event Consumer, Mailpit SMTP</div>
                </div>
                <div className="space-y-1.5 pt-1 border-t border-slate-700/80">
                  {renderStatusBadge(getSvc('notification'))}
                  <div className="flex items-center gap-1 text-[10px] text-slate-300 bg-slate-900 p-1.5 rounded-lg border border-slate-700">
                    <Database className="w-3 h-3 text-purple-400" />
                    <span>Notification DB</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Central Event Bus: RabbitMQ */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-950/60 via-slate-800 to-indigo-950/60 border-2 border-dashed border-blue-500/60 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-blue-300 text-sm">
                  <Radio className="w-4 h-4 text-blue-400 animate-pulse" />
                  RabbitMQ Message Broker (restaurant.events)
                </div>
                <span className="text-[11px] font-mono text-blue-200 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-700/60">
                  Durable Topics & Outbox Queuing
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[10px] font-mono text-slate-300">
                <div className="p-1.5 rounded bg-slate-900/90 border border-slate-700">
                  <span className="text-blue-300 block font-semibold">booking.requested.v1</span>
                  Publish: Booking → Ops
                </div>
                <div className="p-1.5 rounded bg-slate-900/90 border border-slate-700">
                  <span className="text-blue-300 block font-semibold">booking.state-changed.v1</span>
                  Publish: Ops → All (Bk, Trk, Notif)
                </div>
                <div className="p-1.5 rounded bg-slate-900/90 border border-slate-700">
                  <span className="text-blue-300 block font-semibold">booking.cancel-requested.v1</span>
                  Publish: Booking → Ops
                </div>
                <div className="p-1.5 rounded bg-slate-900/90 border border-slate-700">
                  <span className="text-blue-300 block font-semibold">notification.lifecycle.q</span>
                  Buffer chịu lỗi khi Notif down
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Highlight of Hướng 2 Requirements */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-200 text-slate-800 space-y-1">
            <h5 className="font-bold flex items-center gap-1.5 text-xs text-blue-700">
              <Zap className="w-3.5 h-3.5 text-blue-600" /> 1. Bất đồng bộ & Idempotency
            </h5>
            <p className="text-[11px] leading-relaxed text-slate-600">
              <code>POST /api/bookings</code> trả <code>202 QUEUED</code> ngay lập tức. Client kèm{' '}
              <code>Idempotency-Key</code> để chống tạo đơn trùng lặp khi mạng lag.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-indigo-50/80 border border-indigo-200 text-slate-800 space-y-1">
            <h5 className="font-bold flex items-center gap-1.5 text-xs text-indigo-700">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> 2. State Machine & Phiên bản
            </h5>
            <p className="text-[11px] leading-relaxed text-slate-600">
              Mỗi hành động kiểm tra <code>expectedVersion</code>. Nếu 2 lễ tân cùng thao tác hoặc bàn trùng ca,
              backend trả <code>409 CONFLICT</code> bảo vệ tính toàn vẹn dữ liệu.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-100/80 border border-slate-200 text-slate-800 space-y-1">
            <h5 className="font-bold flex items-center gap-1.5 text-xs text-slate-700">
              <Cpu className="w-3.5 h-3.5 text-slate-600" /> 3. Chịu lỗi Outage Recovery
            </h5>
            <p className="text-[11px] leading-relaxed text-slate-600">
              Nếu Notification Service chết (stop container), RabbitMQ đệm tin nhắn an toàn. Khi bật lại, toàn bộ
              thông báo được tiêu thụ tự động mà không mất mát.
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition"
          >
            Đóng
          </button>
        </div>
      </div>
    </Modal>
  );
};
