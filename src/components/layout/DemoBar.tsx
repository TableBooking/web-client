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
      toast.info(`Đã chuyển sang tài khoản ${targetRole}`);
    } catch (err: any) {
      toast.error(err.message || 'Chuyển tài khoản thất bại');
    }
  };

  const handleResetMock = async () => {
    setIsResetting(true);
    try {
      await devApi.resetMock();
      toast.success('Đã reset dữ liệu mock về ban đầu');
      window.location.reload();
    } catch {
      toast.error('Không thể reset mock');
    } finally {
      setIsResetting(false);
    }
  };

  const handleCheckHealth = async () => {
    try {
      const data = await devApi.getHealth();
      toast.success(`Gateway/Mock Health: OK (${data.mode || 'live'})`);
    } catch {
      toast.error('Máy chủ hoặc Mock API chưa chạy trên cổng 4010 / 8080');
    }
  };

  return (
    <>
      <div className="bg-white/95 backdrop-blur-md text-slate-700 text-xs py-1.5 px-4 sm:px-8 flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 shadow-2xs">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
            <Sparkles className="w-3 h-3 text-blue-600" />
            HƯỚNG 2 — EDA & STATE MACHINE
          </span>
          <span className="hidden md:inline text-slate-500">
            Đang đăng nhập: <strong className="text-slate-900">{user?.fullName || 'Khách vãng lai'}</strong>{' '}
            {role && (
              <span className="ml-1 text-[11px] px-2 py-0.5 rounded bg-blue-100/70 text-blue-800 font-mono font-semibold">
                {role}
              </span>
            )}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-slate-400 hidden sm:inline mr-1 text-[11px] font-medium">Chuyển vai trò:</span>
          <button
            onClick={() => handleSwitch('CUSTOMER')}
            disabled={isLoading || role === 'CUSTOMER'}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              role === 'CUSTOMER'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
            title="guest@example.test / Demo123!"
          >
            Khách (Customer)
          </button>
          <button
            onClick={() => handleSwitch('STAFF')}
            disabled={isLoading || role === 'STAFF'}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              role === 'STAFF'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
            title="staff@example.test / Demo123!"
          >
            Lễ tân (Staff)
          </button>
          <button
            onClick={() => handleSwitch('MANAGER')}
            disabled={isLoading || role === 'MANAGER'}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              role === 'MANAGER'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
            title="manager@example.test / Demo123! hoặc DemoManager123!"
          >
            Quản lý (Manager)
          </button>

          <div className="h-4 w-[1px] bg-slate-200 mx-1 hidden sm:block" />

          <button
            onClick={() => setIsGuideOpen(true)}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-700 transition"
            title="Xem kịch bản test nghiệp vụ & demo chịu lỗi"
          >
            <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Kịch bản Test</span>
          </button>

          <button
            onClick={() => setIsArchOpen(true)}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-700 transition"
            title="Xem sơ đồ vi dịch vụ & trạng thái sức khỏe từng microservice"
          >
            <Network className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Sơ đồ Kiến trúc</span>
          </button>

          <button
            onClick={handleResetMock}
            disabled={isResetting}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition"
            title="Reset toàn bộ cơ sở dữ liệu mock về trạng thái ban đầu"
          >
            <RotateCcw className={`w-3 h-3 ${isResetting ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Reset Mock</span>
          </button>

          <button
            onClick={handleCheckHealth}
            className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-emerald-600 transition"
            title="Kiểm tra kết nối Gateway / Mock API"
          >
            <HeartPulse className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Test Guide Modal */}
      <Modal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        title="Kịch bản Nghiệm thu & Chịu lỗi (Hướng 2)"
        description="Quy trình thử nghiệm luồng nghiệp vụ và chứng minh khả năng chịu lỗi RabbitMQ"
        maxWidth="lg"
      >
        <div className="space-y-4 text-xs text-slate-700">
          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 space-y-1">
            <h4 className="font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-700" /> Luồng chính (End-to-End):
            </h4>
            <p>1. Chọn role <strong>Khách (Customer)</strong> → Đặt bàn (ca trưa/tối, số khách 1–12) → Gửi yêu cầu (202 QUEUED → REQUESTED v1).</p>
            <p>2. Chọn role <strong>Lễ tân (Staff)</strong> → Vào Bảng điều phối → Chọn đơn → Bấm <strong>Duyệt bàn</strong> (phân bàn phù hợp) → Chuyển CONFIRMED v2.</p>
            <p>3. Khi khách đến: Lễ tân bấm <strong>Check-in</strong> (CHECKED_IN v3) → <strong>Xếp bàn</strong> (SEATED v4) → Ăn xong bấm <strong>Hoàn tất</strong> (COMPLETED v5).</p>
            <p>4. Bấm <strong>Timeline</strong> tại bất kỳ bước nào để kiểm tra vết sự kiện từ Tracking Service.</p>
          </div>

          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 space-y-1">
            <h4 className="font-bold flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-sky-700" /> Demo Chịu lỗi Notification Outage (Đề bài bắt buộc):
            </h4>
            <p className="font-mono text-[11px] bg-sky-100/70 p-2 rounded">
              docker compose stop notification
            </p>
            <p>• Dừng Notification service: Khách vẫn đặt bàn và Lễ tân vẫn duyệt bình thường (không bị block đồng bộ).</p>
            <p>• Kiểm tra RabbitMQ UI (<code>http://localhost:15672</code>): Queue <code>notification.lifecycle.q</code> tích lũy tin nhắn tồn đọng.</p>
            <p className="font-mono text-[11px] bg-sky-100/70 p-2 rounded">
              docker compose start notification
            </p>
            <p>• Bật lại Notification: Service tiêu thụ sạch backlog, chuyển email vào Mailpit (<code>http://localhost:8025</code>).</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <h4 className="font-bold text-slate-900">Kiểm tra Chống Double Booking & Idempotency:</h4>
            <p>• Hai lễ tân cùng duyệt 1 bàn ở cùng ca: Transaction DB + Unique Partial Index đảm bảo chỉ 1 người thành công, bên còn lại nhận <strong>409 TABLE_CONFLICT</strong>.</p>
            <p>• Header <code>Idempotency-Key</code> tự động sinh cho mỗi lần đặt bàn, chống việc gửi 2 lần do mạng chập chờn.</p>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={() => setIsGuideOpen(false)}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition"
            >
              Đã hiểu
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
