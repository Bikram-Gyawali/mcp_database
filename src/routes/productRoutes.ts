import { FastifyInstance } from 'fastify';
import { productController } from '../controllers/productController';

export async function productRoutes(fastify: FastifyInstance) {
  fastify.get('/', productController.list);
  fastify.get('/:id', productController.get);
}
