"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.productController = exports.ProductController = void 0;
const productService_1 = require("../services/productService");
const zod_1 = require("zod");
class ProductController {
    async list(req) {
        const query = zod_1.z.object({
            limit: zod_1.z.coerce.number().default(10),
            offset: zod_1.z.coerce.number().default(0),
        });
        const { limit, offset } = query.parse(req.query);
        const data = await productService_1.productService.listProducts(limit, offset);
        return { success: true, data };
    }
    async get(req) {
        const params = zod_1.z.object({ id: zod_1.z.string().uuid() });
        const { id } = params.parse(req.params);
        const data = await productService_1.productService.getProductById(id);
        return { success: true, data };
    }
}
exports.ProductController = ProductController;
exports.productController = new ProductController();
