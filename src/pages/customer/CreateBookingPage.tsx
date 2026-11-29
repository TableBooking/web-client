import { formatGuests } from '../../utils/format.ts';
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { bookingApi } from '../../api/booking';
import { paymentApi, formatVnd, type DepositPolicy } from '../../api/payment';
import { generateIdempotencyKey } from '../../api/client';
import { publicApi } from '../../api/public';
import { useAuthStore } from '../../stores/authStore';
import { toast } from '../../stores/toastStore';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { features } from '../../config';
import { RestaurantFloorPlan } from '../../components/restaurant/RestaurantFloorPlan';
import { compatibleSeating, diningSpaces, seatingCapacity, seatingReady } from '../../utils/seating';
import {
  Calendar,
  Phone,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Sun,
  Moon,
  Heart,
  Briefcase,
  Cake,
  Leaf,
  Check,
  ChevronDown,
} from 'lucide-react';
import type { Availability, Restaurant } from '../../types';

export const CreateBookingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuthStore();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDate = tomorrow.toISOString().split('T')[0];

  const [date, setDate] = useState<string>(searchParams.get('date') || defaultDate);
  const [slotCode, setSlotCode] = useState<string>(searchParams.get('slotCode') || 'dinner');
  const [partySize, setPartySize] = useState<number>(
    Number(searchParams.get('partySize')) || 4
  );
  const [contactPhone, setContactPhone] = useState<string>(user?.phone || '');
  const [note, setNote] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [idempotencyKey, setIdempotencyKey] = useState(generateIdempotencyKey);
  const [selectedTableIds, setSelectedTableIds] = useState<string[]>([]);
  const [areaId, setAreaId] = useState(searchParams.get('area') || 'all');
  const [floor, setFloor] = useState(1);
  const [availabilityAttempt, setAvailabilityAttempt] = useState(0);

  const [availability, setAvailability] = useState<Availability | null>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [isCheckingAvail, setIsCheckingAvail] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [depositPolicy, setDepositPolicy] = useState<DepositPolicy | null>(null);
  const [policyError, setPolicyError] = useState(false);
  const [policyAttempt, setPolicyAttempt] = useState(0);
  useEffect(() => {
    let stopped = false;
    paymentApi.policy().then(policy => { if (!stopped) setDepositPolicy(policy); })
      .catch(() => { if (!stopped) setPolicyError(true); });
    return () => { stopped = true; };
  }, [policyAttempt]);
  const [queuedStatus, setQueuedStatus] = useState<{
    bookingId: string;
    step: 'QUEUED' | 'REQUESTED';
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    publicApi.getRestaurant().then(data => { if (live) setRestaurant(data); }).catch(() => {});
    return () => { live = false; };
  }, []);

  // Poll only while queued. Unmounting stops both polling and navigation.
  useEffect(() => {
    if (!queuedStatus || queuedStatus.step !== 'QUEUED') return;
    const bookingId = queuedStatus.bookingId;
    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      attempts++;
      try {
        const booking = await bookingApi.getBooking(bookingId);
        if (cancelled) return;
        if (booking.state !== null) {
          toast.success("Your reservation request has been received.");
          navigate(`/bookings/${bookingId}`, { replace: true });
          return;
        }
      } catch {
        if (cancelled) return;
      }
      if (attempts >= 10) {
        toast.info("Your request is still being processed. You can follow its status in the reservation details.");
        navigate(`/bookings/${bookingId}`, { replace: true });
      } else timer = setTimeout(poll, 2000);
    };
    timer = setTimeout(poll, 1000);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [queuedStatus, navigate]);

  // Pre-check availability when date/slot/size changes
  useEffect(() => {
    if (!date || !slotCode || !partySize) return;
    setSelectedTableIds([]);
    setAvailability(null);
    setIsCheckingAvail(true);
    let isMounted = true;
    const check = async () => {
      setIsCheckingAvail(true);
      try {
        const res = await publicApi.checkAvailability(date, slotCode, partySize);
        if (isMounted) setAvailability(res);
      } catch {
        if (isMounted) setAvailability(null);
      } finally {
        if (isMounted) setIsCheckingAvail(false);
      }
    };

    const timer = setTimeout(check, 250);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [date, slotCode, partySize, availabilityAttempt]);

  const currentAvailability = availability?.date === date && availability.slotCode === slotCode && availability.partySize === partySize ? availability : null;
  const planTables = currentAvailability?.tables ?? [];
  const selectedTables = planTables.filter(t => selectedTableIds.includes(t.id));
  const selectionReady = seatingReady(planTables, selectedTableIds, partySize);
  const toggleTable = (id: string) => setSelectedTableIds(ids => {
    if (ids.includes(id)) return ids.filter(value => value !== id);
    const next = [...ids,id];
    if (next.length > partySize || !compatibleSeating(planTables.filter(t => next.includes(t.id)))) return ids;
    return next;
  });
  const chooseArea = (id: string) => { setAreaId(id); setSelectedTableIds([]); if (id === 'garden') setFloor(1); };
  useEffect(() => { setIdempotencyKey(generateIdempotencyKey()); }, [date, slotCode, partySize, contactPhone, note, selectedTags, selectedTableIds]);

  const handleDateShortcut = (daysAhead: number) => {
    const target = new Date();
    target.setDate(target.getDate() + daysAhead);
    setDate(target.toISOString().split('T')[0]);
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const OCCASION_TAGS = [
    { id: 'birthday', label: "Birthday or anniversary", icon: Cake },
    { id: 'romantic', label: "Date night", icon: Heart },
    { id: 'business', label: "Business meal", icon: Briefcase },
    { id: 'window', label: "Window table", icon: Sun },
    { id: 'vegetarian', label: "Dietary requirements or allergies", icon: Leaf },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const slotId = `${date}-${slotCode}`;

    if (partySize < 1 || partySize > 12) {
      setErrorMessage("Choose a party size between 1 and 12 guests.");
      return;
    }
    if (!selectionReady) { setErrorMessage('Choose available tables with enough seats, or one private room, before sending your request.'); return; }
    if (!depositPolicy?.enabled || policyError) { setErrorMessage('Online deposits are unavailable. Please contact the restaurant.'); return; }

    // Combine tags into note
    const finalNote = [
      selectedTags.length > 0 ? `[Requests: ${selectedTags.join(', ')}]` : '',
      note.trim(),
    ]
      .filter(Boolean)
      .join(' - ');

    setIsSubmitting(true);
    try {
      const receipt = await bookingApi.createBooking(
        {
          slotId,
          partySize,
          requestedTableIds: selectedTableIds,
          note: finalNote || undefined,
          contactPhone: contactPhone.trim() || undefined,
        },
        idempotencyKey
      );

      // Successfully queued (202 Accepted)
      setQueuedStatus({ bookingId: receipt.bookingId, step: 'QUEUED' });
      toast.info("Request received — processing…");
    } catch (err: any) {
      setErrorMessage(
        err.message || "We couldn’t send your reservation request. Please try again."
      );
      setIsSubmitting(false);
      setQueuedStatus(null);
    }
  };

  return (
    <div className="site-container app-content booking-page">
      {/* Queued processing overlay: Displays "Đã nhận yêu cầu — đang xử lý" per spec */}
      {queuedStatus && (
        <div className="fixed inset-0 z-50 bg-ink-900/60 flex items-center justify-center p-4">
          <div className="app-panel p-8 max-w-md w-full text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
              {queuedStatus.step === 'QUEUED' ? (
                <LoadingSpinner size="lg" />
              ) : (
                <CheckCircle2 className="w-10 h-10 text-emerald-500 animate-in zoom-in" />
              )}
            </div>
            <div>
              <span className="text-sm font-semibold text-brand-600">
                {queuedStatus.step === 'QUEUED' ? "Processing" : "Received"}
              </span>
              <h3 className="app-section-title">
                {queuedStatus.step === 'QUEUED'
                  ? "Request received — processing"
                  : "Your reservation request has been received."}
              </h3>
              <p className="text-sm text-ink-500 mt-1 break-all">
                Request reference: {queuedStatus.bookingId}
              </p>
            </div>
            <p className="text-sm text-ink-600 leading-relaxed bg-brand-50/50 p-3 rounded-xl border border-brand-100">
              {queuedStatus.step === 'QUEUED'
                ? "Your request has been saved. Please wait while the restaurant receives it."
                : "Opening your reservation details so you can follow the next update…"}
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="app-page-header mb-8">
        <h1 className="app-page-title">
          Request a reservation
        </h1>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
          <div>{errorMessage}</div>
        </div>
      )}

      <div className="booking-layout">
        <form onSubmit={handleSubmit} inert={isSubmitting} className="app-panel min-w-0 p-4 sm:p-7 space-y-8">
          {/* Step 1: Date & Shortcut Pills */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-ink-100">
              <label htmlFor="booking-date" className="app-section-title flex items-center gap-2">
                <span className="w-6 h-6 shrink-0 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center text-xs font-semibold">
                  1
                </span>
                Dining date
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleDateShortcut(0)}
                  className="site-button site-button-secondary site-button-compact"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => handleDateShortcut(1)}
                  className="site-button site-button-secondary site-button-compact"
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  onClick={() => handleDateShortcut(2)}
                  className="site-button site-button-secondary site-button-compact"
                >
                  In two days
                </button>
              </div>
            </div>

            <div className="relative">
              <Calendar className="w-5 h-5 text-brand-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                id="booking-date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                required
                className="app-input pl-11 pr-4"
              />
            </div>
          </div>

          {/* Step 2: Slot Selection (Lunch / Dinner Cards) */}
          <div className="space-y-3">
            <label className="app-section-title flex items-center gap-2 pb-2 border-b border-ink-100">
              <span className="w-6 h-6 shrink-0 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center text-xs font-semibold">
                2
              </span>
              Dining time
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSlotCode('lunch')}
                aria-pressed={slotCode === 'lunch'}
                className={`p-4 rounded-2xl border text-left transition flex items-start gap-3.5 ${
                  slotCode === 'lunch'
                    ? 'bg-brand-50/70 border-brand-500 ring-2 ring-brand-500/20'
                    : 'bg-white border-ink-200 hover:border-ink-300'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    slotCode === 'lunch'
                      ? 'bg-brand-600 text-white'
                      : 'bg-brand-100 text-brand-700'
                  }`}
                >
                  <Sun className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-ink-900">Lunch</span>
                    {slotCode === 'lunch' && (
                      <span className="text-xs font-medium px-2 py-0.5 bg-brand-100 text-brand-800 rounded">
                        Selected
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-brand-700 mt-0.5">
                    11:30 to 13:00
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSlotCode('dinner')}
                aria-pressed={slotCode === 'dinner'}
                className={`p-4 rounded-2xl border text-left transition flex items-start gap-3.5 ${
                  slotCode === 'dinner'
                    ? 'bg-brand-50/70 border-brand-500 ring-2 ring-brand-500/20'
                    : 'bg-white border-ink-200 hover:border-ink-300'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    slotCode === 'dinner'
                      ? 'bg-brand-600 text-white'
                      : 'bg-brand-100 text-brand-700'
                  }`}
                >
                  <Moon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-ink-900">Dinner</span>
                    {slotCode === 'dinner' && (
                      <span className="text-xs font-medium px-2 py-0.5 bg-brand-100 text-brand-800 rounded">
                        Selected
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-brand-700 mt-0.5">
                    18:00 to 19:30
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Step 3: Party Size (1 to 12 guests) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-ink-100">
              <label className="app-section-title flex items-center gap-2">
                <span className="w-6 h-6 shrink-0 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center text-xs font-semibold">
                  3
                </span>
                Party size (1–12 guests)
              </label>
              <span className="text-sm text-brand-700 font-semibold">
                {formatGuests(partySize)}
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPartySize(num)}
                  aria-pressed={partySize === num}
                  className={`min-h-11 py-2.5 rounded-xl font-medium text-sm border transition flex flex-col items-center justify-center ${
                    partySize === num
                      ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                      : 'bg-ink-50 border-ink-200 text-ink-700 hover:bg-ink-100'
                  }`}
                >
                  <span>{num}</span>
                </button>
              ))}
            </div>
          </div>

          <section aria-labelledby="choose-seating-title">
            <h2 id="choose-seating-title" className="app-section-title flex items-center gap-2 pb-2 border-b border-ink-100"><span className="w-6 h-6 shrink-0 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center text-xs">4</span>Choose your tables & location</h2>
            <div className="seating-area-options" role="group" aria-label="Dining area">
              {Object.entries(diningSpaces).map(([id,space]) => <button key={id} type="button" className="seating-area-option" aria-pressed={areaId === id} onClick={() => chooseArea(areaId === id ? 'all' : id)}><img src={`https://images.unsplash.com/${space.photo}?auto=format&fit=crop&w=400&q=80`} alt="" loading="lazy" /><span>{space.name}{areaId === id && <Check size={15} />}</span></button>)}
            </div>
            {isCheckingAvail ? <LoadingSpinner label="Loading available seating…" className="py-10" /> : !currentAvailability?.tables ? <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">We couldn’t load the seating plan. <button type="button" className="underline min-h-11" onClick={() => setAvailabilityAttempt(v => v+1)}>Try again</button></div> : <>
              {!currentAvailability.bookingOpen && <p role="status" className="mb-4 text-sm text-rose-800">This dining time is closed. Choose another date or dining time.</p>}
              <RestaurantFloorPlan tables={planTables} selectedIds={selectedTableIds} onSelect={toggleTable} onClear={() => setSelectedTableIds([])} floor={floor} onFloorChange={setFloor} areaId={areaId} />
              <div className="mt-4 flex flex-wrap justify-between items-center gap-3 text-sm text-ink-600">
                <span role="status">{selectedTables.length > 0 && !selectionReady ? `${partySize - seatingCapacity(selectedTables)} more seats needed` : ''}</span>
                <button type="button" onClick={() => setAvailabilityAttempt(v => v+1)} className="min-h-11 underline underline-offset-4">Refresh availability</button>
              </div>
            </>}
          </section>

          {/* Step 5: Special Occasion Tags & Contact */}
          <div className="space-y-4">
            <label className="app-section-title flex items-center gap-2 pb-2 border-b border-ink-100">
              <span className="w-6 h-6 shrink-0 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center text-xs font-semibold">
                5
              </span>
              Special requests and contact details
            </label>

            {/* Quick Occasion Tags */}
            <div className="space-y-2">
              <span className="text-sm font-semibold text-ink-600">Add a request:</span>
              <div className="flex flex-wrap gap-2">
                {OCCASION_TAGS.map((tag) => {
                  const Icon = tag.icon;
                  const active = selectedTags.includes(tag.label);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.label)}
                      className={`inline-flex items-center gap-2 min-h-11 px-3 py-2 rounded-lg text-sm font-medium border transition ${
                        active
                          ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                          : 'bg-ink-50 border-ink-200 text-ink-700 hover:bg-ink-100'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tag.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-1">
              <div>
                <label htmlFor="booking-phone" className="app-label block text-sm font-semibold text-ink-700 mb-1">
                  Contact phone number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    id="booking-phone"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="For example: +84 90 000 0000"
                    className="app-input pl-10 pr-4"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="booking-note" className="app-label block text-sm font-semibold text-ink-700 mb-1">
                  Additional notes (optional)
                </label>
                <textarea
                  id="booking-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="For example: We’ll need a high chair. Please note any dietary requirements."
                  rows={2}
                  maxLength={500}
                  className="app-input"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting || !selectionReady || isCheckingAvail || !depositPolicy?.enabled || policyError}
              className="site-button site-button-primary w-full"
            >
              {isSubmitting ? (
                <>
                  <LoadingSpinner size="sm" />
                  Sending reservation request…
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Send reservation request
                </>
              )}
            </button>
          </div>
        </form>

        <div className="booking-summary">
          <div className="app-panel space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-ink-100">
              <h2 className="app-section-title">Reservation summary</h2>
            </div>

            {/* Restaurant & Booking Snapshot */}
            <div className="space-y-4 text-sm">
              <div>
                <span className="text-sm font-semibold text-ink-900 block mt-0.5">
                  {restaurant?.name || "Restaurant"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-5">
                <div>
                  <span className="text-ink-500 block text-sm">Dining date:</span>
                  <span className="font-semibold text-ink-900 text-sm mt-0.5 block">
                    {date}
                  </span>
                </div>
                <div>
                  <span className="text-ink-500 block text-sm">Dining time:</span>
                  <span className="font-semibold text-brand-700 text-sm mt-0.5 block">
                    {slotCode === 'lunch' ? "Lunch (11:30)" : "Dinner (18:00)"}
                  </span>
                </div>
                <div>
                  <span className="text-ink-500 block text-sm">Party size:</span>
                  <span className="font-semibold text-ink-900 text-sm mt-0.5 block">
                    {formatGuests(partySize)}
                  </span>
                </div>
              </div>

              <div className="border-t border-ink-100 pt-4" aria-live="polite">
                <span className="text-ink-500 block text-sm">Seating</span>
                {selectedTables.length ? <>
                  <strong className="mt-2 block text-sm text-brand-800">{selectedTables.map(t => t.id).join(', ')}{selectedTables.length === 1 && selectedTables[0].privateRoom ? ' (private room)' : ''}</strong>
                  <p className="mt-1 text-sm text-ink-600">Floor {selectedTables[0].floor} · {seatingCapacity(selectedTables)} seats</p>
                </> : <p className="mt-2 text-sm text-ink-600">No table selected</p>}
              </div>

              {selectedTags.length > 0 && (
                <div>
                  <span className="text-ink-500 block text-sm mb-1">Special requests:</span>
                  <div className="flex flex-wrap gap-1">
                    {selectedTags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-xs font-medium px-2 py-1 rounded bg-brand-50 text-brand-800"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-ink-100 pt-4 space-y-2 text-sm">
              <h3 className="font-semibold text-ink-900">Deposit required</h3>
              {depositPolicy?.enabled && !policyError ? <>
                <p className="font-semibold text-ink-900">{formatVnd(depositPolicy.perGuestVnd * partySize)} ({formatVnd(depositPolicy.perGuestVnd)} per guest)</p>
                <p className="text-ink-600">After sending your request, scan the bank QR within {depositPolicy.ttlMinutes} minutes and before your dining time. The restaurant can confirm your seating after receiving the full deposit.</p>
              </> : <p className="text-rose-700" role="status">{policyError ? 'We couldn’t load the deposit details.' : depositPolicy ? 'Online deposits are unavailable. Please contact the restaurant.' : 'Loading deposit details…'}</p>}
              {policyError && <button type="button" className="site-button site-button-secondary site-button-compact" onClick={() => { setPolicyError(false); setPolicyAttempt(value => value + 1); }}>Try again</button>}
            </div>
            <p className="text-sm text-ink-600">Subject to restaurant confirmation. If your request is declined after payment, contact the restaurant to arrange a refund.</p>
            <details className="reservation-policy">
              <summary>Reservation policy<ChevronDown className="plan-disclosure-icon" size={16} aria-hidden="true" /></summary>
              <p>Request cancellation at least 120 minutes before your dining time.</p>
              <p>Please arrive within 15 minutes of your dining time.</p>
            </details>

            {/* Technical Idempotency preview */}
            {features.mock && <div className="pt-2 app-reference bg-ink-900 text-ink-300 p-3 rounded-xl border border-ink-800">
              <span className="text-brand-400 block font-semibold mb-0.5">Idempotency-Key Header:</span>
              <span className="break-all">{idempotencyKey}</span>
            </div>}
          </div>
        </div>
      </div>
    </div>
  );
};
