import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, RefreshCw } from 'lucide-react';
import { paymentApi, formatVnd, type Deposit } from '../../api/payment';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../ui/LoadingSpinner';

export function DepositPanel({ bookingId, allowTransfer, staff = false, onStatus }: {
  bookingId: string; allowTransfer: boolean; staff?: boolean; onStatus?: (status: Deposit['status'] | null) => void;
}) {
  const [deposit, setDeposit] = useState<Deposit | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    let stopped = false;
    let pollTimer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const data = await paymentApi.deposit(bookingId);
        if (stopped) return;
        setDeposit(data); setError(''); onStatus?.(data.status);
      } catch (error) {
        if (stopped) return;
        onStatus?.(null);
        setError((error as { code?: string }).code === 'DEPOSIT_NOT_FOUND'
          ? 'Your deposit is being prepared. Check again shortly.'
          : 'We couldn’t check your deposit. Please check again before transferring.');
      }
      if (!stopped) pollTimer = setTimeout(poll, 5000);
    };
    void poll();
    const clockTimer = setInterval(() => setNow(Date.now()), 1000);
    return () => { stopped = true; clearTimeout(pollTimer); clearInterval(clockTimer); };
  }, [bookingId, attempt, onStatus]);

  const remaining = deposit ? Math.max(0, Math.ceil((Date.parse(deposit.expiresAt) - now) / 1000)) : 0;
  const payable = deposit?.status === 'PENDING' && deposit.resolution === 'NONE' && remaining > 0 && allowTransfer && !error;
  const copy = async (value: string) => {
    try { await navigator.clipboard.writeText(value); toast.success('Copied.'); }
    catch { toast.error('Copy is unavailable. Please select and copy the value.'); }
  };
  return <section className="app-panel p-5 sm:p-7 space-y-5" aria-labelledby="deposit-title">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 id="deposit-title" className="app-section-title">Reservation deposit</h2>
        {deposit && <p className="app-meta mt-1">{formatVnd(deposit.perGuestVnd)} × {deposit.partySize} guests</p>}
      </div>
      {deposit && <strong className="text-xl text-ink-900">{formatVnd(deposit.amountVnd)}</strong>}
    </div>
    {error ? <div role="alert" className="space-y-3">
      <p className="text-sm text-rose-700">{error}</p>
      <button type="button" onClick={() => setAttempt(value => value + 1)} className="site-button site-button-secondary site-button-compact"><RefreshCw size={16} />Check again</button>
    </div> : !deposit ? <LoadingSpinner label="Preparing deposit…" /> : <>
      <p role="status" className="text-sm font-semibold text-ink-900 flex items-center gap-2">
        {deposit.status === 'PAID' && <CheckCircle2 size={18} className="text-emerald-600" />}
        {deposit.status === 'PAID' ? 'Deposit received' : deposit.status === 'EXPIRED' || deposit.status === 'PENDING' && remaining === 0 ? 'Payment window expired' : deposit.status === 'CANCELLED' ? 'Payment closed' : 'Awaiting deposit'}
      </p>
      {deposit.resolution !== 'NONE' ? <p className="text-sm text-rose-700" role="status">
        {deposit.resolution === 'REFUND_REQUIRED' ? 'A transfer needs a refund review. Contact the restaurant; no automatic refund has been sent.' : 'A transfer needs to be checked by the restaurant. Please contact us before sending any more money.'}
      </p> : deposit.status === 'PAID' ? <p className="text-sm text-ink-600">{staff ? 'The deposit has been received. You can now review and confirm the seating.' : 'Your deposit has been received. The restaurant will review your seating request. Keep this receipt so the deposit can be applied to your bill.'}</p>
        : deposit.status === 'EXPIRED' || deposit.status === 'PENDING' && remaining === 0 ? <p className="text-sm text-ink-600">Please do not transfer to this code. Place a new request; if you already transferred, contact the restaurant for help.</p>
        : deposit.status === 'CANCELLED' ? <p className="text-sm text-ink-600">This request no longer accepts deposits. If you already transferred, contact the restaurant.</p> : null}
      {payable && !staff && deposit.qrDataUrl ? <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-5 items-start">
        <img src={deposit.qrDataUrl} alt={`Bank transfer QR for a deposit of ${formatVnd(deposit.amountVnd)}`} width={200} height={200} className="w-[200px] max-w-full mx-auto bg-white" />
        <div className="space-y-3 min-w-0 text-sm">
          <p className="font-semibold text-ink-900">Pay within {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</p>
          <dl className="space-y-2">
            <div><dt className="text-ink-500">Bank</dt><dd className="font-semibold break-words">{deposit.bankName}</dd></div>
            <div><dt className="text-ink-500">Account holder</dt><dd className="font-semibold break-words">{deposit.accountName}</dd></div>
            <div><dt className="text-ink-500">Account number</dt><dd className="flex items-center gap-2 font-semibold break-all">{deposit.accountNumber}<button type="button" className="site-button site-button-secondary site-button-icon shrink-0" aria-label="Copy account number" onClick={() => copy(deposit.accountNumber)}><Copy size={16} /></button></dd></div>
            <div><dt className="text-ink-500">Transfer reference</dt><dd className="flex items-center gap-2 font-semibold break-all">{deposit.transferContent}<button type="button" className="site-button site-button-secondary site-button-icon shrink-0" aria-label="Copy transfer reference" onClick={() => copy(deposit.transferContent)}><Copy size={16} /></button></dd></div>
          </dl>
          <p className="text-ink-600">Use the exact amount and reference. This page updates automatically after the bank confirms your transfer.</p>
        </div>
      </div> : null}
      {deposit.status === 'PENDING' && deposit.resolution === 'NONE' && remaining > 0 && !staff && !deposit.qrDataUrl ? <p className="text-sm text-ink-600">{deposit.transferReady === false ? 'Preparing transfer instructions. Please check again shortly.' : 'Bank transfers are temporarily unavailable. Please contact the restaurant.'}</p> : null}
      {deposit.status === 'PENDING' && !allowTransfer && !staff ? <p className="text-sm text-ink-600">Wait for the restaurant to register your request before transferring.</p> : null}
      {!staff && <p className="app-meta border-t border-ink-100 pt-4">Seating is subject to restaurant confirmation. If your request is declined after payment, contact the restaurant to arrange a refund.</p>}
      {staff && deposit.resolution !== 'NONE' ? <p className="app-meta">Compare this transfer with the bank statement and arrange any refund with the guest.</p> : null}
    </>}
  </section>;
}
