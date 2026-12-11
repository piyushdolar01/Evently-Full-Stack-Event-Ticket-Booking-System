import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Sparkles, ArrowRight, CalendarDays, Ticket, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AttendeeDetails, EventItem } from '../types';
import { request } from '../lib/api';
import { EventCard } from '../components/EventCard';
import { BookingModal } from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';

export default function Discover() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('soonest');
  const [selected, setSelected] = useState<EventItem | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const { user, updateUser } = useAuth();

  const load = async () => {
    try { setEvents(await request<EventItem[]>('/events')); setError(''); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to load events'); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const categories = useMemo(() => ['All', ...Array.from(new Set(events.map(e => e.category))).sort()], [events]);
  const filtered = useMemo(() => {
    const result = events.filter(e => (category === 'All' || e.category.toLowerCase() === category.toLowerCase()) && `${e.name} ${e.venue} ${e.category} ${e.description}`.toLowerCase().includes(query.toLowerCase()));
    return result.sort((a, b) => sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  }, [events, category, query, sort]);

  const book = async (tickets: number, attendee: AttendeeDetails) => {
    if (!selected || !user) return;
    const booking = await request<{ bookingReference?: string }>(`/events/${selected.id}/book`, { method: 'POST', body: JSON.stringify({ tickets, ...attendee }) });
    updateUser({ ...user, phone: attendee.attendeePhone });
    setNotice(`Booking confirmed${booking.bookingReference ? ` · Reference ${booking.bookingReference}` : ''}. Your ticket details are available in My Bookings.`);
    await load();
  };

  return <>
    <section className="hero-wrap"><div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-[1.05fr_.95fr] lg:py-24"><div>
      <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet/15 bg-white/80 px-4 py-2 text-xs font-extrabold tracking-wide text-violet"><Sparkles size={14} /> YOUR CITY. YOUR MOMENT. YOUR EVENT.</div>
      <h1 className="max-w-2xl font-display text-5xl font-extrabold leading-[1.08] tracking-[-.055em] text-ink sm:text-6xl lg:text-7xl">Make plans.<br /><span className="gradient-text">Make memories.</span></h1>
      <p className="mt-6 max-w-lg text-lg leading-8 text-slate-500">Discover experiences worth showing up for. Compare dates, venues and ticket prices, then book in a few simple steps.</p>
      <div className="mt-8 flex flex-wrap items-center gap-3"><a href="#events" className="btn-primary">Explore events <ArrowRight size={17} /></a><span className="flex items-center gap-2 text-sm font-semibold text-slate-500"><Ticket size={16} /> Secure, simple booking</span></div>
      <div className="mt-12 flex flex-wrap gap-8"><div><p className="font-display text-3xl font-extrabold">One</p><p className="text-xs text-slate-500">Simple checkout</p></div><div className="h-12 w-px bg-slate-200" /><div><p className="font-display text-3xl font-extrabold">Live</p><p className="text-xs text-slate-500">Seat availability</p></div><div className="h-12 w-px bg-slate-200" /><div><p className="font-display text-3xl font-extrabold">Clear</p><p className="text-xs text-slate-500">Booking history</p></div></div>
    </div><div className="hero-art"><img src="https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1400" alt="Crowd enjoying a live concert" /><div className="floating-note"><span className="grid h-10 w-10 place-items-center rounded-xl bg-mint text-ink"><CalendarDays size={19} /></span><div><b className="block text-sm">The good times are live</b><span className="text-xs text-slate-500">Find your next story</span></div></div><div className="art-orb" /></div></div></section>
    <section id="events" className="mx-auto max-w-7xl px-5 py-16">
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="eyebrow">CURATED FOR YOU</p><h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Find your next <span className="gradient-text">experience.</span></h2><p className="mt-2 text-slate-500">Search, filter and compare upcoming events.</p></div><div className="flex flex-wrap gap-2">{categories.map(c => <button key={c} onClick={() => setCategory(c)} className={`filter-chip ${category === c ? 'filter-active' : ''}`}>{c}</button>)}</div></div>
      <div className="mb-7 grid gap-3 sm:grid-cols-[1fr_220px]"><label className="search-box"><Search size={18} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search events, venues, categories…" aria-label="Search events" /></label><label className="field-label flex-row items-center rounded-2xl border border-slate-100 bg-white px-3"><SlidersHorizontal size={17} /><select className="w-full bg-transparent py-3 text-sm outline-none" value={sort} onChange={e => setSort(e.target.value)}><option value="soonest">Soonest first</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
      {notice && <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">{notice}<Link to="/bookings" className="font-extrabold underline">View my bookings</Link></div>}
      {error && <div className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}. Check that the backend server is running.</div>}
      {loading ? <div className="rounded-3xl bg-white p-12 text-center text-slate-500">Loading events…</div> : filtered.length ? <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{filtered.map(event => <EventCard key={event.id} event={event} onBook={e => { setNotice(''); if (!user) { setNotice('Please sign in to continue with booking.'); return; } setSelected(e); }} />)}</div> : <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-violet/10 text-violet"><Search /></div><h3 className="mt-4 font-display text-xl font-extrabold">No events found</h3><p className="mt-2 text-sm text-slate-500">Try a different search or category.</p><button className="btn-secondary mt-4" onClick={() => { setQuery(''); setCategory('All'); setSort('soonest'); }}><RotateCcw size={14} /> Clear filters</button></div>}
      {!user && <p className="mt-6 text-center text-sm text-slate-500">Have an account? <Link className="font-extrabold text-violet" to="/login">Sign in</Link> to reserve your tickets.</p>}
    </section>
    {selected && user && <BookingModal event={selected} user={user} onClose={() => setSelected(null)} onConfirm={book} />}
  </>;
}
