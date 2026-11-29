import { formatGuests, formatTables } from '../../utils/format.ts';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, Clock3, MessageSquareText, RotateCw, Search, Users, XCircle } from 'lucide-react';
import { publicApi } from '../../api/public';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { STATE_CONFIG } from '../ui/StateBadge';
import type { Area, Availability, BookingState, Restaurant, Slot } from '../../types';
import './home.css';

const dishes = [
  { name: "Truffle Wagyu A5 Steak", category: "Main course", price: '890,000 VND', image: 'photo-1544025162-d76694265947', description: "Seared Wagyu with black truffle and asparagus." },
  { name: "Herb-Seared Norwegian Salmon", category: "Seafood", price: '520,000 VND', image: 'photo-1519708227418-c8fd9a32b7a2', description: "Salmon with lemon butter and mashed potatoes." },
  { name: "Nha Trang Lobster Gratin", category: "Chef’s special", price: '1,250,000 VND', image: 'photo-1729707691140-d0a5a1d2bb7a', description: "Baked lobster with Gruyere cheese." },
  { name: "Chocolate Mousse", category: "Dessert", price: '190,000 VND', image: 'photo-1578985545062-69928b1d9587', description: "Belgian chocolate with mixed berries." },
];
const areaPhoto = (area: Area) => {
  const name = area.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (/vuon|ngoai troi|garden|outdoor|terrace/.test(name)) return 'photo-1793089547217-f7f719310075';
  if (/vip|rieng|private/.test(name)) return 'photo-1414235077428-338989a2e8c0';
  return 'photo-1517248135467-4c7edcad34c4';
};
const lifecycle: BookingState[] = ['REQUESTED', 'CONFIRMED', 'CHECKED_IN', 'SEATED', 'COMPLETED'];
const photo = (id: string, width = 700) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
const dateAfter = (days: number) => {
  const d = new Date(); d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function HomeContent() {
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [areas, setAreas] = useState<Area[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [date, setDate] = useState(() => dateAfter(1));
  const [slotCode, setSlotCode] = useState('dinner');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState(false);
  const [partySize, setPartySize] = useState(4);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<Availability | null>(null);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setCatalogLoading(true);
    Promise.allSettled([publicApi.getRestaurant(), publicApi.getAreas()]).then(([r, a]) => {
      if (!live) return;
      if (r.status === 'fulfilled') setRestaurant(r.value);
      if (a.status === 'fulfilled') setAreas(a.value.filter(area => area.active));
      setCatalogError(r.status === 'rejected' || a.status === 'rejected' ? "We couldn’t load the restaurant details. Please try again." : null);
      setCatalogLoading(false);
    });
    return () => { live = false; };
  }, [catalogAttempt]);

  useEffect(() => {
    let live = true;
    setSlotsLoading(true);
    setSlotsError(false);
    setResult(null);
    publicApi.getSlots(date).then(data => {
      if (!live) return;
      setSlots(data);
      setSlotCode(current => data.some(s => s.code === current && s.bookingOpen) ? current : data.find(s => s.bookingOpen)?.code || '');
    }).catch(() => { if (live) { setSlots([]); setSlotsError(true); } })
      .finally(() => { if (live) setSlotsLoading(false); });
    return () => { live = false; };
  }, [date, catalogAttempt]);

  const time = (value: string) => new Date(value).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: restaurant?.timezone || 'Asia/Ho_Chi_Minh' });
  const slotLabel = (s: Slot) => `${s.code === 'lunch' ? "Lunch" : s.code === 'dinner' ? "Dinner" : s.code} · ${time(s.startsAt)}–${time(s.endsAt)}`;
  const checkAvailability = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!slotCode) return;
    setChecking(true); setAvailabilityError(null); setResult(null);
    try { setResult(await publicApi.checkAvailability(date, slotCode, partySize)); }
    catch { setAvailabilityError("We couldn’t check availability. Please try again in a moment."); }
    finally { setChecking(false); }
  };
  const reserve = () => {
    if (!result) return;
    navigate(`/bookings/new?${new URLSearchParams({ date: result.date, slotCode: result.slotCode, partySize: String(result.partySize) })}`);
  };

  return (
    <>
      <section id="availability" aria-labelledby="availability-title" className="home-availability home-section scroll-mt-8">
        <div className="site-container">
          <div className="home-section-heading">
            <h2 id="availability-title" className="site-title">Find a table<br /><em>for your next meal</em></h2>
            <div className="max-w-sm text-sm leading-relaxed text-ink-200">
              <p>Choose your date, dining time, and party size to see which tables are available.</p>
              {restaurant && <p className="mt-3 font-ui font-semibold text-white">{restaurant.name}</p>}
            </div>
          </div>
          {catalogError && <div role="alert" className="home-notice mb-6 flex flex-wrap items-center justify-between gap-3">
            <p>{catalogError}</p><button type="button" onClick={() => setCatalogAttempt(v => v + 1)} disabled={catalogLoading} className="inline-flex min-h-11 items-center gap-2 font-action"><RotateCw className="h-4 w-4" aria-hidden="true" />Try again</button>
          </div>}
          <form onSubmit={checkAvailability}>
            <fieldset disabled={checking} className="home-booking-fields grid gap-5 lg:grid-cols-[1fr_1.3fr_0.8fr_auto] lg:items-end">
              <div>
                <label htmlFor="availability-date" className="home-field-label"><CalendarDays className="h-4 w-4" aria-hidden="true" />Dining date</label>
                <input id="availability-date" type="date" value={date} min={dateAfter(0)} required onChange={e => { setDate(e.target.value); setResult(null); }} className="home-input" />
              </div>
              <div>
                <label htmlFor="availability-slot" className="home-field-label"><Clock3 className="h-4 w-4" aria-hidden="true" />Dining time</label>
                <select id="availability-slot" value={slotCode} disabled={slotsLoading || slotsError} required onChange={e => { setSlotCode(e.target.value); setResult(null); }} className="home-input">
                  {slotsLoading ? <option value="">Loading dining times…</option> : slotsError ? <option value="">Dining times unavailable</option> : !slots.some(s => s.bookingOpen) ? <option value="">No dining times available for this date</option> : slots.map(s => <option key={s.code} value={s.code} disabled={!s.bookingOpen}>{slotLabel(s)}{s.bookingOpen ? '' : ' (Closed)'}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="availability-guests" className="home-field-label"><Users className="h-4 w-4" aria-hidden="true" />Party size</label>
                <select id="availability-guests" value={partySize} onChange={e => { setPartySize(Number(e.target.value)); setResult(null); }} className="home-input">
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(n => <option key={n} value={n}>{formatGuests(n)}</option>)}
                </select>
              </div>
              <button type="submit" disabled={checking || slotsLoading || !slotCode || slotsError} className="site-button site-button-primary h-[54px]">
                {checking ? <LoadingSpinner size="sm" /> : <Search className="h-4 w-4" aria-hidden="true" />}{checking ? "Checking availability…" : "Check availability"}
              </button>
            </fieldset>
          </form>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-ink-200">
            <span className="mr-2">Quick dates</span>{["Today", "Tomorrow", "In two days"].map((label, i) => <button key={label} type="button" disabled={checking} onClick={() => { setDate(dateAfter(i)); setResult(null); }} className="home-date-shortcut">{label}</button>)}
          </div>
          {slotsError && <p role="alert" className="mt-4 text-sm text-ink-200">We couldn’t load the dining times. <button type="button" onClick={() => setCatalogAttempt(v => v + 1)} className="min-h-11 underline underline-offset-4">Try again</button></p>}
          {availabilityError && <p role="alert" className="home-notice mt-6">{availabilityError}</p>}
          {result && <div role="status" className="home-availability-result mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              {result.available ? <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" /> : <XCircle className="h-6 w-6 shrink-0" aria-hidden="true" />}
              <div><p className="font-ui font-semibold">{result.available ? 'Seating available for your party' : "No suitable tables available"}</p><p className="mt-1 text-sm text-ink-200">Date: {result.date}, {formatGuests(result.partySize)}. {result.available ? result.availableTableCount ? `${formatTables(result.availableTableCount)} can seat your party, or combine tables on the floor plan.` : 'Combine tables on the floor plan to seat your party.' : "Try a different date or dining time."}</p></div>
            </div>
            {result.available && <button type="button" onClick={reserve} className="site-button site-button-light shrink-0">Continue to reservation <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>}
          </div>}
        </div>
      </section>

      <section id="menu" aria-labelledby="menu-title" className="home-section bg-white">
        <div className="site-container">
          <div className="home-section-heading">
            <div><h2 id="menu-title" className="site-title">Something worth<br />sitting down for</h2><p className="home-section-copy">A few dishes to look forward to on your next visit.</p></div>
            <Link to="/bookings/new" className="site-text-link">Request a table <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <div className="grid gap-7 sm:grid-cols-2 xl:grid-cols-4">
            {dishes.map(dish => <article key={dish.name} className="home-dish">
              <Link to="/bookings/new" className="home-photo-link" aria-label={`Request a table to enjoy ${dish.name}`}><img src={photo(dish.image)} alt={dish.name} width="700" height="840" loading="lazy" className="aspect-[5/6] w-full object-cover" /></Link>
              <div className="mt-5 flex items-center justify-between gap-3 font-action text-sm"><span className="text-ink-500">{dish.category}</span><span className="whitespace-nowrap text-brand-700">{dish.price}</span></div>
              <h3 className="mt-2 font-ui text-lg font-semibold leading-snug text-ink-900">{dish.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{dish.description}</p>
            </article>)}
          </div>
        </div>
      </section>

      <section id="dining-spaces" aria-labelledby="spaces-title" className="home-section">
        <div className="site-container">
          <div className="home-section-heading"><h2 id="spaces-title" className="site-title">Set the scene<br />for your next meal</h2><p className="home-section-copy max-w-sm">Explore the restaurant’s dining areas before planning your visit.</p></div>
          {catalogLoading ? <LoadingSpinner label="Loading dining areas…" className="py-16" /> : areas.length ? <div className="home-spaces-grid">
            {areas.map(area => <Link key={area.id} to={`/bookings/new?area=${encodeURIComponent(area.id)}`} className="home-area group">
              <div className="home-photo-link"><img src={photo(areaPhoto(area), 1000)} alt={`Illustrative photo for ${area.name}`} width="1000" height="750" loading="lazy" className="aspect-[4/3] w-full object-cover" /></div>
              <div className="mt-5 flex items-center justify-between gap-3"><h3 className="font-display text-3xl text-ink-900">{area.name}</h3><span className="home-area-arrow"><ArrowUpRight className="h-5 w-5" aria-hidden="true" /></span></div>
              <p className="mt-2 text-sm text-ink-600">{area.id === 'garden' ? 'Open-air tables among the greenery · Floor 1' : area.id === 'private' ? 'Three private rooms · 8, 12 and 12 guests' : 'Window seats and shared dining · Floors 1 & 2'}<span className="block mt-2 text-brand-700">Explore the floor plan →</span></p>
            </Link>)}
          </div> : <div className="rounded-2xl border border-ink-200 bg-white p-8 text-ink-600"><p>{catalogError ? "We couldn’t load the dining areas." : "No dining areas are currently open."}</p>{catalogError && <button onClick={() => setCatalogAttempt(v => v + 1)} className="site-text-link mt-3">Try again</button>}</div>}
        </div>
      </section>

      <section id="journey" aria-labelledby="journey-title" className="home-section bg-white">
        <div className="site-container">
          <div className="home-section-heading"><h2 id="journey-title" className="site-title">From your request<br />to your first bite</h2><p className="home-section-copy max-w-sm">Follow each step in your account, from your reservation request to the end of your meal.</p></div>
          <ol className="home-journey grid gap-6 sm:grid-cols-2 xl:grid-cols-5">{lifecycle.map((state, i) => <li key={state} className="border-t border-ink-200 pt-6"><span className="font-display text-4xl text-brand-300">{String(i + 1).padStart(2, '0')}</span><h3 className="mt-5 font-ui text-base font-semibold text-ink-900">{STATE_CONFIG[state].label}</h3><p className="mt-2 text-sm leading-relaxed text-ink-500">{STATE_CONFIG[state].description}</p></li>)}</ol>
          {restaurant?.cancelBeforeMinutes !== undefined && <p className="mt-8 border-t border-ink-200 pt-6 text-sm leading-relaxed text-ink-500">Cancellation requests must be sent at least {restaurant.cancelBeforeMinutes} minutes before your dining time. You can follow the result in your reservation details.</p>}
        </div>
      </section>

      <section id="guest-reviews" aria-labelledby="reviews-title" className="home-section home-reviews">
        <div className="site-container grid items-center gap-12 lg:grid-cols-2 lg:gap-24">
          <div><h2 id="reviews-title" className="site-title">From our<br />guests</h2><p className="home-section-copy max-w-md">Guest feedback, when available, appears here.</p></div>
          <div className="home-review-empty"><MessageSquareText className="mb-5 h-8 w-8 text-brand-600" strokeWidth={1.5} aria-hidden="true" /><h3 className="font-ui text-lg font-semibold text-ink-900">No guest reviews have been published.</h3><p className="mt-3 text-sm leading-relaxed text-ink-500">You can find your previous visits in your reservation history.</p><Link to="/bookings" className="site-text-link mt-4">View my reservations <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link></div>
        </div>
      </section>

    </>
  );
}
