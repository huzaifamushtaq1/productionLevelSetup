import express, { Request, Response } from 'express';
import helmet from 'helmet';
// @ts-ignore
import cors from 'cors';
import morgan from 'morgan';
import { logger } from './config/logger';
import authRoutes from './routes/auth';
import todoRoutes from './routes/todos';
import { errorHandler, ApiError } from './middleware/errorHandler';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));

// Logging middleware
app.use(morgan('combined', {
  stream: {
    write: (message) => logger.info(message.trim()),
  },
}));

// Body parsing middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: true }));

// Health check route
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/todos', todoRoutes);

// API documentation
app.get('/api', (_req: Request, res: Response) => {
  res.status(200).json({
    name: 'Todo API',
    version: '1.0.0',
    description: 'Production-level Todo API with JWT authentication',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        getCurrentUser: 'GET /api/auth/me',
      },
      todos: {
        create: 'POST /api/todos',
        list: 'GET /api/todos',
        get: 'GET /api/todos/:todoId',
        update: 'PATCH /api/todos/:todoId',
        delete: 'DELETE /api/todos/:todoId',
        stats: 'GET /api/todos/stats/overview',
      },
    },
  });
});

// 404 handler
app.use((req: Request, _res: Response) => {
  throw new ApiError(404, `Route ${req.originalUrl} not found`);
});

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
