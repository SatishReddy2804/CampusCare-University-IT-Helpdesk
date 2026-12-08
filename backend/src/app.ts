import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { swaggerSpec } from './config/swagger';
import { errorHandler } from './middleware/errorHandler';
import { sendError } from './utils/response';

import healthRoutes from './routes/health.routes';
import authRoutes from './routes/auth.routes';
import incidentsRoutes from './routes/incidents.routes';
import campusPulseRoutes from './routes/campusPulse.routes';
import duplicatesRoutes from './routes/duplicates.routes';
import slaRiskRoutes from './routes/slaRisk.routes';
import problemsRoutes from './routes/problems.routes';
import knowledgeRoutes from './routes/knowledge.routes';
import catalogRoutes from './routes/catalog.routes';
import feedbackRoutes from './routes/feedback.routes';
import notificationsRoutes from './routes/notifications.routes';
import analyticsRoutes from './routes/analytics.routes';
import adminRoutes from './routes/admin.routes';

export const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = new Set([...env.corsOrigins, env.frontendUrl].filter(Boolean));

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients (curl, server-to-server, health checks) or allowlisted origins
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));
if (env.nodeEnv !== 'test') {
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

app.use('/api/v1', apiLimiter);

// OpenAPI / Swagger Docs
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api/docs.json', (_req, res) => res.json(swaggerSpec));

// Versioned REST API Routes
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/incidents', incidentsRoutes);
app.use('/api/v1/campus-pulse', campusPulseRoutes);
app.use('/api/v1/duplicates', duplicatesRoutes);
app.use('/api/v1/sla-risk', slaRiskRoutes);
app.use('/api/v1/problems', problemsRoutes);
app.use('/api/v1/knowledge', knowledgeRoutes);
app.use('/api/v1/catalog', catalogRoutes);
app.use('/api/v1/feedback', feedbackRoutes);
app.use('/api/v1/notifications', notificationsRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/admin', adminRoutes);

app.use((_req, res) => {
  return sendError(res, 'Endpoint not found', 404);
});

app.use(errorHandler);
