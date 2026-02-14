import { db } from '../config/db';
import { orders, orderItems } from '../db/schema';
import { eq } from 'drizzle-orm';

export class OrderService {
  async createOrder(userId: string, items: { productId: string; quantity: number; unitPrice: number }[]) {
    return await db.transaction(async (tx) => {
      const totalAmount = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0).toString();
      
      const [newOrder] = await tx.insert(orders).values({
        userId,
        totalAmount,
        status: 'pending',
      }).returning();

      await tx.insert(orderItems).values(
        items.map(item => ({
          orderId: newOrder.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice.toString(),
        }))
      );

      return newOrder;
    });
  }

  async getOrder(id: string) {
    return db.query.orders.findFirst({
      where: eq(orders.id, id),
      with: {
        items: {
          with: {
            product: true
          }
        },
        user: true,
      }
    });
  }

  async updateStatus(id: string, status: string) {
    const [updated] = await db.update(orders)
      .set({ status })
      .where(eq(orders.id, id))
      .returning();
    return updated;
  }
}

export const orderService = new OrderService();
