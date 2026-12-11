import { CalendarDays, MapPin, ArrowUpRight, Ticket } from 'lucide-react';
import type { EventItem } from '../types';
export function EventCard({ event, onBook }: { event: EventItem; onBook: (e: EventItem) => void }) {
  const started = new Date(event.startsAt) <= new Date();
  const sold = event.availableSeats === 0;
  return (
    <article className="event-card group">
      <div className="relative h-52 overflow-hidden">
        <img src={event.imageUrl || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200'} alt={event.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-ink backdrop-blur">{event.category}</div>
        <div className="absolute bottom-4 right-4 rounded-xl bg-ink/90 px-3 py-2 text-sm font-bold text-white">₹{event.price.toLocaleString('en-IN')}</div>
      </div>
      <div className="p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-500"><CalendarDays size={14} />{new Date(event.startsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}<span>•</span>{new Date(event.startsAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
        <h3 className="font-display text-xl font-extrabold tracking-tight text-ink">{event.name}</h3>
        <p className="mt-2 flex items-center gap-2 text-sm text-slate-500"><MapPin size={15} />{event.venue}</p>
        {event.description && <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{event.description}</p>}
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4"><span className={`text-xs font-semibold ${event.availableSeats <= 10 ? 'text-amber-700' : 'text-slate-500'}`}>{sold ? 'Sold out' : `${event.availableSeats} seats left`}</span><button disabled={sold || started} onClick={() => onBook(event)} className="btn-primary !px-4 !py-2.5 disabled:cursor-not-allowed disabled:bg-slate-300">{sold ? 'Sold out' : started ? 'Started' : <>Book tickets <ArrowUpRight size={15} /></>}</button></div>
      </div>
    </article>
  );
}
