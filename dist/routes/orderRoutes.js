"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderRoutes = orderRoutes;
const orderController_1 = require("../controllers/orderController");
async function orderRoutes(fastify) {
    fastify.post('/', orderController_1.orderController.create);
    fastify.get('/:id', orderController_1.orderController.get);
    fastify.patch('/:id/status', orderController_1.orderController.updateStatus);
}
