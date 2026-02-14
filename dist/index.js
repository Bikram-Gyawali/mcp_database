"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config"); // Load .env before anything else
const fastify_1 = __importDefault(require("fastify"));
const env_1 = require("./config/env");
const app = (0, fastify_1.default)({
    logger: {
        level: env_1.env.LOG_LEVEL,
    },
});
// Global Error Handler
app.setErrorHandler((error, request, reply) => {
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
const userRoutes_1 = require("./routes/userRoutes");
const productRoutes_1 = require("./routes/productRoutes");
const orderRoutes_1 = require("./routes/orderRoutes");
app.register(userRoutes_1.userRoutes, { prefix: '/users' });
app.register(productRoutes_1.productRoutes, { prefix: '/products' });
app.register(orderRoutes_1.orderRoutes, { prefix: '/orders' });
const start = async () => {
    try {
        await app.listen({ port: env_1.env.PORT, host: '0.0.0.0' });
        console.log(`Server listening on port ${env_1.env.PORT}`);
    }
    catch (err) {
        app.log.error(err);
        process.exit(1);
    }
};
start();
