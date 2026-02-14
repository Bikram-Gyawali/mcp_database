import 'dotenv/config'; // Load .env before anything else
import Fastify from 'fastify';
import { env } from './config/env';
import { db } from './config/db';

const app = Fastify({
  logger: {
    level: env.LOG_LEVEL,
  },
});

// Global Error Handler
app.setErrorHandler((error: any, request, reply) => {
  request.log.error(error);
  
  const statusCode = error.statusCode || 500;
  const response = {
    success: false,
    error: {
      code: error.code || 'INTERNAL_SERVER_ERROR',
      message: error.message || 'Internal Server Error',
    },
    data: null,
    meta: {
      requestId: request.id,
    }
  };

  reply.status(statusCode).send(response);
});

// Health check
app.get('/health', async () => {
  return { success: true, status: 'ok' };
});

import { userRoutes } from './routes/userRoutes';
import { productRoutes } from './routes/productRoutes';
import { orderRoutes } from './routes/orderRoutes';
app.register(userRoutes, { prefix: '/users' });
app.register(productRoutes, { prefix: '/products' });
app.register(orderRoutes, { prefix: '/orders' });

const start = async () => {

  try {
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
    console.log(`Server listening on port ${env.PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
