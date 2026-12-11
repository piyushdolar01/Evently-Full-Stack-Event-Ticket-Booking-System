import { useEffect, useState } from 'react';
import { CalendarDays, MapPin, Ticket, RefreshCw, UserRound, Mail, Phone, Printer, ClipboardCopy } from 'lucide-react';
import type { Booking } from '../types';
import { request } from '../lib/api';

export default function Bookings() {
  const [items, setItems] = useState<Booking[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const load = async () => {
    try { setItems(await request<Booking[]>('/bookings/me')); setError(''); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to load bookings'); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const cancel = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try { await request(`/bookings/${id}/cancel`, { method: 'POST' }); setNotice('Booking cancelled. Your seats have been returned.'); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Cancellation failed'); }
  };
  const copyReference = async (value: string) => {
    try { await navigator.clipboard.writeText(value); setNotice('Booking reference copied.'); }
    catch { setNotice(`Booking reference: ${value}`); }
  };

  return <section className="mx-auto min-h-[65vh] max-w-7xl px-5 py-14 print-area">
    <p className="eyebrow">YOUR EVENT JOURNEY</p><div className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="mt-2 font-display text-4xl font-extrabold">My bookings<span className="text-violet">.</span></h1><p className="mt-2 text-slate-500">Your tickets, attendee information and booking status in one place.</p></div><span className="rounded-full bg-violet/10 px-4 py-2 text-sm font-bold text-violet">{items.length} booking{items.length === 1 ? '' : 's'}</span></div>
    {notice && <p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">{notice}</p>}{error && <p className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
    {loading ? <div className="mt-8 rounded-3xl bg-white p-12 text-center text-slate-500">Loading your bookings…</div> : <div className="mt-8 space-y-5">{items.map(b => <article key={b.id} className="booking-ticket rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="mb-2 flex flex-wrap items-center gap-2"><span className={`status-pill ${b.status === 'CONFIRMED' ? 'status-ok' : 'status-muted'}`}>{b.status}</span><span className="text-xs text-slate-400">Booked {new Date(b.bookedAt).toLocaleString()}</span></div><h2 className="font-display text-2xl font-extrabold">{b.event.name}</h2><p className="mt-1 text-sm text-slate-500">{b.event.category} · {b.event.venue}</p></div><div className="rounded-2xl bg-slate-50 px-4 py-3"><p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Booking reference</p><button type="button" className="mt-1 flex items-center gap-2 font-mono text-sm font-extrabold text-violet" onClick={() => b.bookingReference && copyReference(b.bookingReference)}>{b.bookingReference || b.id.slice(0, 12).toUpperCase()} <ClipboardCopy size={13} /></button></div></div>
      <div className="mt-5 grid gap-3 border-y border-dashed border-slate-200 py-5 sm:grid-cols-2"><p className="flex items-center gap-2 text-sm text-slate-600"><CalendarDays size={15} />{new Date(b.event.startsAt).toLocaleString()}</p><p className="flex items-center gap-2 text-sm text-slate-600"><MapPin size={15} />{b.event.venue}</p><p className="flex items-center gap-2 text-sm text-slate-600"><UserRound size={15} />{b.attendeeName || 'Attendee details not recorded'}</p><p className="flex items-center gap-2 text-sm text-slate-600"><Mail size={15} />{b.attendeeEmail || '—'}</p><p className="flex items-center gap-2 text-sm text-slate-600"><Phone size={15} />{b.attendeePhone || '—'}</p><p className="flex items-center gap-2 text-sm text-slate-600"><Ticket size={15} />{b.tickets} ticket(s) × ₹{b.unitPrice.toLocaleString('en-IN')}</p></div>
      {b.attendeeNotes && <p className="mt-3 text-sm text-slate-500"><b>Special request:</b> {b.attendeeNotes}</p>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs text-slate-400">Total amount</p><p className="font-display text-2xl font-extrabold">₹{b.totalPrice.toLocaleString('en-IN')}</p></div><div className="flex flex-wrap gap-2"><button type="button" className="btn-secondary" onClick={() => window.print()}><Printer size={15} /> Print ticket</button>{b.status === 'CONFIRMED' && new Date(b.event.startsAt) > new Date() && <button type="button" className="btn-secondary text-rose-600" onClick={() => cancel(b.id)}><RefreshCw size={15} /> Cancel booking</button>}</div></div>
    </article>)}{!items.length && !error && <div className="rounded-3xl bg-white p-12 text-center shadow-soft"><Ticket className="mx-auto text-violet" size={32} /><h3 className="mt-4 font-display text-xl font-extrabold">Your next memory is waiting</h3><p className="mt-2 text-sm text-slate-500">You haven't booked any events yet.</p></div>}</div>}
  </section>;
}
