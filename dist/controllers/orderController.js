"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderController = exports.OrderController = void 0;
const orderService_1 = require("../services/orderService");
const zod_1 = require("zod");
class OrderController {
    async create(req, reply) {
        const bodySchema = zod_1.z.object({
            userId: zod_1.z.string().uuid(),
            items: zod_1.z.array(zod_1.z.object({
                productId: zod_1.z.string().uuid(),
                quantity: zod_1.z.number().int().positive(),
                unitPrice: zod_1.z.number().positive(),
            })).min(1),
        });
        const { userId, items } = bodySchema.parse(req.body);
        const order = await orderService_1.orderService.createOrder(userId, items);
        reply.status(201).send({ success: true, data: order });
    }
    async get(req) {
        const params = zod_1.z.object({ id: zod_1.z.string().uuid() });
        const { id } = params.parse(req.params);
        const order = await orderService_1.orderService.getOrder(id);
        if (!order)
            throw { statusCode: 404, message: 'Order not found' };
        return { success: true, data: order };
    }
    async updateStatus(req) {
        const params = zod_1.z.object({ id: zod_1.z.string().uuid() });
        const body = zod_1.z.object({ status: zod_1.z.string() });
        const { id } = params.parse(req.params);
        const { status } = body.parse(req.body);
        const updated = await orderService_1.orderService.updateStatus(id, status);
        return { success: true, data: updated };
    }
}
exports.OrderController = OrderController;
exports.orderController = new OrderController();
