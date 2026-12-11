import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.middleware';
import { requireAdmin } from '../middleware/admin.middleware';
import { addSeats, createEvent, deleteEvent, eventSchema, listUpcoming, searchEvents, updateEvent } from '../services/event.service';
import { bookTickets } from '../services/booking.service';

const router = Router();
// Browsing is public; changes and bookings require authentication.
router.get('/search', async (req, res, next) => {
  try { res.json(await searchEvents(req.query as Record<string, string>)); } catch (e) { next(e); }
});
router.get('/', async (_req, res, next) => {
  try { res.json(await listUpcoming()); } catch (e) { next(e); }
});
router.post('/', authenticate, requireAdmin, async (req, res, next) => {
  try { res.status(201).json(await createEvent(eventSchema.parse(req.body))); } catch (e) { next(e); }
});
router.put('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try { const body = eventSchema.partial().parse(req.body); res.json(await updateEvent(req.params.id, body)); } catch (e) { next(e); }
});
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try { await deleteEvent(req.params.id); res.status(204).send(); } catch (e) { next(e); }
});
router.post('/:id/book', authenticate, async (req, res, next) => {
  try {
    const body = z.object({
      tickets: z.number().int().min(1).max(10),
      attendeeName: z.string().trim().min(2).max(100),
      attendeeEmail: z.string().trim().email().max(160),
      attendeePhone: z.string().trim().regex(/^\+?[0-9\s()-]{10,18}$/),
      attendeeNotes: z.string().trim().max(500).optional().default(''),
    }).parse(req.body);
    res.status(201).json(await bookTickets(req.user!.id, req.params.id, body.tickets, body));
  } catch (e) { next(e); }
});
router.post('/:id/add-seats', authenticate, requireAdmin, async (req, res, next) => {
  try { const { seats } = z.object({ seats: z.number().int().min(1) }).parse(req.body); res.json(await addSeats(req.params.id, seats)); } catch (e) { next(e); }
});
export default router;
