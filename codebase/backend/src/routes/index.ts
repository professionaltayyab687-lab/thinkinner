import { Router } from 'express';
import { sendData } from '../shared/http/responses.js';

// Each module's router is mounted here, e.g. router.use('/bookings', bookingsRoutes);
export const router = Router();

router.get('/health', (_req, res) => {
  sendData(res, { status: 'ok', time: new Date().toISOString() });
});
