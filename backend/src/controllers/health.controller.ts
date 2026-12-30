import { Request, Response } from 'express';
import { getDatabaseStatus } from '../config/database';

export function getHealth(_req: Request, res: Response): void {
  const dbStatus = getDatabaseStatus();
  const isHealthy = dbStatus === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'ok' : 'degraded',
    database: dbStatus,
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  });
}
