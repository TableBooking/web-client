import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-md border border-blue-100">
          <UtensilsCrossed className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight">404</h1>
          <h2 className="text-xl font-bold text-slate-800 mt-2">Trang không tồn tại</h2>
          <p className="text-sm text-slate-500 mt-1">
            Đường dẫn bạn yêu cầu không có trong hệ thống nhà hàng hoặc đã được di chuyển.
          </p>
        </div>
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Trở về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
};
