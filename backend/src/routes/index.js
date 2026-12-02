import { Router } from 'express';

const router = Router();

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'abcveterinaria-api',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

export default router;
