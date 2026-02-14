"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.productRoutes = productRoutes;
const productController_1 = require("../controllers/productController");
async function productRoutes(fastify) {
    fastify.get('/', productController_1.productController.list);
    fastify.get('/:id', productController_1.productController.get);
}
