import { Router } from 'express';
import { logger } from '../utils/logger';

const router = Router();

const EMBED_HEALTH_URL = 'https://embed.3speak.tv/health';

router.get('/embed', async (req, res) => {
  const start = Date.now();
  try {
    const response = await fetch(EMBED_HEALTH_URL, {
      signal: AbortSignal.timeout(10000)
    });
    const responseTime = Date.now() - start;

    res.json({
      success: true,
      data: {
        alive: response.ok,
        responseTime,
        lastCheck: new Date().toISOString()
      }
    });
  } catch (error) {
    const responseTime = Date.now() - start;
    logger.warn('Embed service health check failed', error);
    res.json({
      success: true,
      data: {
        alive: false,
        responseTime,
        lastCheck: new Date().toISOString()
      }
    });
  }
});

export default router;
