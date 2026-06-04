import { Router } from 'express';
import { MongoDBConnector } from '../services/mongodb';
import { logger } from '../utils/logger';
import { ApiResponse } from '../types/index';
import { basicAuthMiddleware } from '../utils/auth';
import { config } from '../config';

const router = Router();

let mongodb: MongoDBConnector;
let encoderMapCache: Map<string, string> = new Map();
let encoderMapLastFetched = 0;
const ENCODER_MAP_TTL_MS = 5 * 60 * 1000; // 5 minutes

const getServices = () => {
  if (!mongodb) {
    mongodb = MongoDBConnector.getInstance();
  }
  return { mongodb };
};

const getEncoderMap = async (): Promise<Map<string, string>> => {
  const now = Date.now();
  if (now - encoderMapLastFetched > ENCODER_MAP_TTL_MS) {
    const { mongodb } = getServices();
    encoderMapCache = await mongodb.getEmbedEncoderMap();
    encoderMapLastFetched = now;
  }
  return encoderMapCache;
};

/**
 * GET /api/direct-encoding/jobs
 * Get direct encoding jobs (embed-jobs) with video metadata
 */
router.get('/jobs', async (req, res) => {
  try {
    const { mongodb } = getServices();
    const limit = Math.min(parseInt(req.query.limit as string) || 30, 100);
    const page  = Math.max(parseInt(req.query.page  as string) || 1, 1);
    const skip  = (page - 1) * limit;

    const [{ jobs, total }, encoderMap] = await Promise.all([
      mongodb.getEmbedJobs(limit, skip),
      getEncoderMap()
    ]);

    const enriched = (jobs as any[]).map(job => ({
      ...job,
      encoderHiveAccount: encoderMap.get(job.assignedWorker) || null
    }));

    res.json({
      success: true,
      data: enriched,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    logger.error('Error fetching embed jobs', error);
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch embed jobs'
    };
    res.status(500).json(response);
  }
});

/**
 * GET /api/direct-encoding/stats
 * Get statistics about direct encoding jobs
 */
const EMBED_ENCODERS_URL = 'https://embed.3speak.tv/api/v0/encoders/community';

const getOnlineEncoderCount = async (): Promise<number> => {
  try {
    const res = await fetch(EMBED_ENCODERS_URL, { signal: AbortSignal.timeout(8000) });
    const data = await res.json() as any;
    const encoders: any[] = data.encoders || data || [];
    return encoders.filter((e: any) => e.alive === true).length;
  } catch {
    return 0;
  }
};

router.get('/stats', async (req, res) => {
  try {
    const { mongodb } = getServices();

    const [stats, encoderMap, onlineEncoders] = await Promise.all([
      mongodb.getEmbedJobStats(),
      getEncoderMap(),
      getOnlineEncoderCount()
    ]);

    const enrichedStats = {
      ...stats,
      onlineEncoders,
      encoderDistribution: stats.encoderDistribution.map(item => ({
        ...item,
        hiveAccount: encoderMap.get(item.encoder) || null
      }))
    };

    const response: ApiResponse = {
      success: true,
      data: enrichedStats
    };

    res.json(response);
  } catch (error) {
    logger.error('Error fetching embed job stats', error);
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch embed job stats'
    };
    res.status(500).json(response);
  }
});

/**
 * POST /api/direct-encoding/jobs/:owner/:permlink/redispatch
 * Proxy endpoint to redispatch a job via embed video service
 * @protected Requires admin authentication
 */
router.post('/jobs/:owner/:permlink/redispatch', basicAuthMiddleware, async (req, res) => {
  try {
    const { owner, permlink } = req.params;

    logger.info(`Admin redispatch request for job: ${owner}/${permlink}`);

    const embedAdminPassword = process.env.EMBED_ADMIN_PASSWORD || config.admin.password;

    if (!embedAdminPassword) {
      logger.error('EMBED_ADMIN_PASSWORD not configured');
      return res.status(500).json({
        success: false,
        error: 'Embed admin password not configured on server'
      });
    }

    const embedApiUrl = `https://embed.3speak.tv/admin/jobs/${owner}/${permlink}/redispatch`;

    const embedResponse = await fetch(embedApiUrl, {
      method: 'POST',
      headers: {
        'X-Admin-Password': embedAdminPassword
      }
    });

    const embedData = await embedResponse.json().catch(() => ({})) as any;

    if (!embedResponse.ok) {
      logger.error(`Embed service redispatch failed: ${embedResponse.status}`, embedData);
      return res.status(embedResponse.status).json({
        success: false,
        error: embedData.error || `Embed service returned ${embedResponse.status}`
      });
    }

    logger.info(`Job ${owner}/${permlink} successfully redispatched`);
    res.json(embedData);
  } catch (error) {
    logger.error('Error proxying redispatch request', error);
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to redispatch job'
    };
    res.status(500).json(response);
  }
});

export default router;
