import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { requireAdmin } from '../middleware/admin.middleware';
import { cancelBooking, getAdminBookings, getMyBookings } from '../services/booking.service';

const router = Router();
router.use(authenticate);
router.get('/me', async (req, res, next) => {
  try { res.json(await getMyBookings(req.user!.id)); } catch (e) { next(e); }
});
router.get('/admin', requireAdmin, async (_req, res, next) => {
  try { res.json(await getAdminBookings()); } catch (e) { next(e); }
});
router.post('/:id/cancel', async (req, res, next) => {
  try { res.json(await cancelBooking(req.user!.id, req.params.id)); } catch (e) { next(e); }
});
export default router;
