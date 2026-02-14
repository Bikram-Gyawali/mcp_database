"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderService = exports.OrderService = void 0;
const db_1 = require("../config/db");
const schema_1 = require("../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
class OrderService {
    async createOrder(userId, items) {
        return await db_1.db.transaction(async (tx) => {
            const totalAmount = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0).toString();
            const [newOrder] = await tx.insert(schema_1.orders).values({
                userId,
                totalAmount,
                status: 'pending',
            }).returning();
            await tx.insert(schema_1.orderItems).values(items.map(item => ({
                orderId: newOrder.id,
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice.toString(),
            })));
            return newOrder;
        });
    }
    async getOrder(id) {
        return db_1.db.query.orders.findFirst({
            where: (0, drizzle_orm_1.eq)(schema_1.orders.id, id),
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
    async updateStatus(id, status) {
        const [updated] = await db_1.db.update(schema_1.orders)
            .set({ status })
            .where((0, drizzle_orm_1.eq)(schema_1.orders.id, id))
            .returning();
        return updated;
    }
}
exports.OrderService = OrderService;
exports.orderService = new OrderService();
