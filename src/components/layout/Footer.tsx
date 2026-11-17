import React from 'react';
import { UtensilsCrossed, ShieldCheck, Cpu } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white text-slate-600 py-12 border-t border-slate-200 text-sm mt-auto shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <span>GourmetTable Restaurant</span>
            </div>
            <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
              Hệ thống đặt bàn nhà hàng hướng sự kiện (Event-Driven Architecture) với máy trạng thái nghiêm ngặt (State Machine), Outbox pattern, chống double booking và tích hợp microservices V2.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Contract-First OpenAPI V2
              </span>
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <Cpu className="w-4 h-4 text-blue-600" /> RabbitMQ & Idempotency
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-slate-900 text-xs font-bold uppercase tracking-wider mb-3">
              Quy định & Chính sách
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>Hủy trước ca: <span className="text-blue-600 font-semibold">120 phút</span></li>
              <li>Cửa sổ Check-in: <span className="text-blue-600 font-semibold">-30p đến +15p</span></li>
              <li>Xử lý No-show: <span className="text-rose-600 font-semibold">Sau 15 phút trễ</span></li>
              <li>Ca phục vụ: <span className="text-slate-900 font-medium">Trưa (11:30) & Tối (18:00)</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-900 text-xs font-bold uppercase tracking-wider mb-3">
              Liên hệ nhà hàng
            </h4>
            <div className="text-xs space-y-2 text-slate-600">
              <p>Địa chỉ: Hải Châu, TP. Đà Nẵng</p>
              <p>Hotline: 0236 000 000</p>
              <p>Múi giờ: Asia/Ho_Chi_Minh (UTC+7)</p>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 GourmetTable SOA Platform. Thiết kế theo ĐẶC TẢ V2.</p>
          <p className="font-mono text-[11px] text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
            Gateway: /api • Mock Target: 127.0.0.1:4010
          </p>
        </div>
      </div>
    </footer>
  );
};
