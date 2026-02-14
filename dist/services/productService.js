"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.productService = exports.ProductService = void 0;
const db_1 = require("../config/db");
const schema_1 = require("../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
class ProductService {
    async listProducts(limit, offset) {
        return db_1.db.query.products.findMany({
            limit,
            offset,
            with: {
                category: true,
                inventory: true,
            }
        });
    }
    async getProductById(id) {
        const product = await db_1.db.query.products.findFirst({
            where: (0, drizzle_orm_1.eq)(schema_1.products.id, id),
            with: {
                category: true,
                inventory: true,
            }
        });
        if (!product)
            throw { statusCode: 404, message: 'Product not found' };
        return product;
    }
}
exports.ProductService = ProductService;
exports.productService = new ProductService();
