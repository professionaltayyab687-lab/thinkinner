import { Router } from 'express';

// Each module's router is mounted here, e.g. router.use('/bookings', bookingsRoutes);
export const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});
