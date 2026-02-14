import { FastifyInstance } from 'fastify';
import { orderController } from '../controllers/orderController';

export async function orderRoutes(fastify: FastifyInstance) {
  fastify.post('/', orderController.create);
  fastify.get('/:id', orderController.get);
  fastify.patch('/:id/status', orderController.updateStatus);
}
