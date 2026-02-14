import { FastifyInstance } from 'fastify';
import { userController } from '../controllers/userController';

export async function userRoutes(fastify: FastifyInstance) {
  fastify.get('/', userController.list);
  fastify.get('/:id', userController.get);
  fastify.post('/', userController.create);
}
