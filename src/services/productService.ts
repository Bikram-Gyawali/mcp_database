import { db } from '../config/db';
import { products, categories, inventory } from '../db/schema';
import { eq, sql } from 'drizzle-orm';

export class ProductService {
  async listProducts(limit: number, offset: number) {
    return db.query.products.findMany({
      limit,
      offset,
      with: {
        category: true,
        inventory: true,
      }
    });
  }

  async getProductById(id: string) {
    const product = await db.query.products.findFirst({
      where: eq(products.id, id),
      with: {
        category: true,
        inventory: true,
      }
    });
    if (!product) throw { statusCode: 404, message: 'Product not found' };
    return product;
  }
}

export const productService = new ProductService();
