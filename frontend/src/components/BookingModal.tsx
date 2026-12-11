import { useState } from 'react';
import { X, Minus, Plus, Ticket, CalendarDays, MapPin, UserRound, Mail, Phone, FileText, ShieldCheck } from 'lucide-react';
import type { EventItem, User, AttendeeDetails } from '../types';

type Props = {
  event: EventItem;
  user: User;
  onClose: () => void;
  onConfirm: (tickets: number, attendee: AttendeeDetails) => Promise<void>;
};

export function BookingModal({ event, user, onClose, onConfirm }: Props) {
  const [count, setCount] = useState(1);
  const [attendeeName, setAttendeeName] = useState(user.name);
  const [attendeeEmail, setAttendeeEmail] = useState(user.email);
  const [attendeePhone, setAttendeePhone] = useState(user.phone || '');
  const [attendeeNotes, setAttendeeNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const total = count * event.price;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onConfirm(count, { attendeeName, attendeeEmail, attendeePhone, attendeeNotes });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && !busy && onClose()}>
      <section className="modal-card booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <button type="button" className="absolute right-5 top-5 icon-button" onClick={onClose} aria-label="Close" disabled={busy}><X /></button>
        <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-violet/10 text-violet"><Ticket /></div>
        <p className="eyebrow">SECURE CHECKOUT</p>
        <h2 id="booking-title" className="mt-2 font-display text-2xl font-extrabold">Complete your booking</h2>
        <div className="mt-4 rounded-2xl bg-slate-50 p-4">
          <h3 className="font-display text-lg font-extrabold">{event.name}</h3>
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-500"><CalendarDays size={15} />{new Date(event.startsAt).toLocaleString()}</p>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-500"><MapPin size={15} />{event.venue}</p>
          <p className="mt-2 text-xs font-semibold text-emerald-700">{event.availableSeats} seats currently available</p>
        </div>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between"><label className="field-label">Ticket quantity</label><span className="text-xs text-slate-500">Maximum 10 per booking</span></div>
            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
              <div><b>₹{event.price.toLocaleString('en-IN')}</b><p className="text-xs text-slate-500">per ticket</p></div>
              <div className="flex items-center gap-3"><button type="button" className="count-btn" disabled={count <= 1 || busy} onClick={() => setCount(v => v - 1)}><Minus size={15} /></button><b className="w-5 text-center">{count}</b><button type="button" className="count-btn" disabled={count >= Math.min(10, event.availableSeats) || busy} onClick={() => setCount(v => v + 1)}><Plus size={15} /></button></div>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-4">
            <div className="mb-3 flex items-center justify-between"><h3 className="font-display font-extrabold">Attendee details</h3><span className="text-xs text-emerald-700">Account details prefilled</span></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="field-label sm:col-span-2"><span className="flex items-center gap-2"><UserRound size={14}/> Full name *</span><input className="field-input" required minLength={2} maxLength={100} autoComplete="name" value={attendeeName} onChange={e => setAttendeeName(e.target.value)} placeholder="Name on ticket" /></label>
              <label className="field-label"><span className="flex items-center gap-2"><Mail size={14}/> Email *</span><input className="field-input" required type="email" maxLength={160} autoComplete="email" value={attendeeEmail} onChange={e => setAttendeeEmail(e.target.value)} placeholder="you@example.com" /></label>
              <label className="field-label"><span className="flex items-center gap-2"><Phone size={14}/> Mobile number *</span><input className="field-input" required type="tel" minLength={10} maxLength={18} pattern="[+]?[0-9 ()-]{10,18}" autoComplete="tel" value={attendeePhone} onChange={e => setAttendeePhone(e.target.value)} placeholder="+91 98765 43210" /></label>
              <label className="field-label sm:col-span-2"><span className="flex items-center gap-2"><FileText size={14}/> Special request (optional)</span><textarea className="field-input min-h-20" maxLength={500} value={attendeeNotes} onChange={e => setAttendeeNotes(e.target.value)} placeholder="Accessibility needs or notes for the organiser" /></label>
            </div>
          </div>
          <div className="rounded-2xl bg-ink p-4 text-white">
            <div className="flex items-center justify-between text-sm text-white/70"><span>{count} × ticket</span><span>₹{total.toLocaleString('en-IN')}</span></div>
            <div className="mt-2 flex items-center justify-between border-t border-white/15 pt-3"><span className="font-semibold">Total payable</span><strong className="font-display text-2xl">₹{total.toLocaleString('en-IN')}</strong></div>
            <p className="mt-2 text-xs text-white/60">No payment gateway is connected in this demo. Booking is confirmed directly.</p>
          </div>
          <p className="flex items-start gap-2 text-xs leading-5 text-slate-500"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-600" />Your contact details are used for this booking and shown in your booking record.</p>
          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          <div className="flex gap-2"><button type="button" className="btn-secondary flex-1 justify-center" onClick={onClose} disabled={busy}>Back</button><button className="btn-primary flex-[2] justify-center" disabled={busy || event.availableSeats < 1}>{busy ? 'Confirming…' : 'Confirm booking'}</button></div>
        </form>
      </section>
    </div>
  );
}
