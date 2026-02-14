import { FastifyRequest, FastifyReply } from 'fastify';
import { orderService } from '../services/orderService';
import { z } from 'zod';

export class OrderController {
  async create(req: FastifyRequest, reply: FastifyReply) {
    const bodySchema = z.object({
      userId: z.string().uuid(),
      items: z.array(z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().positive(),
        unitPrice: z.number().positive(),
      })).min(1),
    });

    const { userId, items } = bodySchema.parse(req.body);
    const order = await orderService.createOrder(userId, items);
    
    reply.status(201).send({ success: true, data: order });
  }

  async get(req: FastifyRequest) {
    const params = z.object({ id: z.string().uuid() });
    const { id } = params.parse(req.params);
    const order = await orderService.getOrder(id);
    if (!order) throw { statusCode: 404, message: 'Order not found' };
    return { success: true, data: order };
  }
  
  async updateStatus(req: FastifyRequest) {
      const params = z.object({ id: z.string().uuid() });
      const body = z.object({ status: z.string() });
      
      const { id } = params.parse(req.params);
      const { status } = body.parse(req.body);
      
      const updated = await orderService.updateStatus(id, status);
      return { success: true, data: updated };
  }
}

export const orderController = new OrderController();
