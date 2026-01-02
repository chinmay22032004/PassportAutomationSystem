// socketTest.js - Placeholder socket test route
import { Router } from 'express';
import { io } from '../server.js';
const router = Router();

router.get('/test', (req, res) => {
  io.emit('test_event', { message: 'Socket test broadcast' });
  res.json({ ok: true });
});

export default router;
