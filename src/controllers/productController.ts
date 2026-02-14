import { FastifyRequest, FastifyReply } from 'fastify';
import { productService } from '../services/productService';
import { z } from 'zod';

export class ProductController {
  async list(req: FastifyRequest) {
    const query = z.object({
      limit: z.coerce.number().default(10),
      offset: z.coerce.number().default(0),
    });
    const { limit, offset } = query.parse(req.query);
    const data = await productService.listProducts(limit, offset);
    return { success: true, data };
  }

  async get(req: FastifyRequest) {
    const params = z.object({ id: z.string().uuid() });
    const { id } = params.parse(req.params);
    const data = await productService.getProductById(id);
    return { success: true, data };
  }
}

export const productController = new ProductController();
