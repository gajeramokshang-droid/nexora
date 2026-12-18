import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { openApiSpec } from './docs/openapi';
import authRoutes from './routes/auth.routes';
import communitiesRoutes from './routes/communities.routes';
import membersRoutes from './routes/members.routes';
import connectionsRoutes from './routes/connections.routes';
import referralsRoutes from './routes/referrals.routes';
import eventsRoutes from './routes/events.routes';
import marketplaceRoutes from './routes/marketplace.routes';
import messagingRoutes from './routes/messaging.routes';
import contentRoutes from './routes/content.routes';

export function createApp() {
  const app = express();

  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(
    cors({
      origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(','),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'nexora-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.get('/api/openapi.json', (_req, res) => res.json(openApiSpec));

  app.use('/api/auth', authRoutes);
  app.use('/api/communities', communitiesRoutes);
  app.use('/api/members', membersRoutes);
  app.use('/api', connectionsRoutes);
  app.use('/api/referrals', referralsRoutes);
  app.use('/api/events', eventsRoutes);
  app.use('/api/marketplace', marketplaceRoutes);
  app.use('/api', messagingRoutes);
  app.use('/api', contentRoutes);

  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[NEXORA API Error]', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  });

  return app;
}
