"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRepository = exports.UserRepository = void 0;
const db_1 = require("../config/db");
const schema_1 = require("../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
class UserRepository {
    async findAll(limit = 10, offset = 0) {
        return db_1.db.query.users.findMany({
            limit,
            offset,
            with: {
                role: true,
            },
            columns: {
                passwordHash: false, // Exclude password from query
            }
        });
    }
    async findById(id) {
        return db_1.db.query.users.findFirst({
            where: (0, drizzle_orm_1.eq)(schema_1.users.id, id),
            with: {
                role: true,
            },
            columns: {
                passwordHash: false,
            }
        });
    }
    async findByEmail(email) {
        return db_1.db.query.users.findFirst({
            where: (0, drizzle_orm_1.eq)(schema_1.users.email, email),
            with: {
                role: true,
            },
        });
    }
    async create(data) {
        const result = await db_1.db.insert(schema_1.users).values(data).returning();
        return result[0];
    }
}
exports.UserRepository = UserRepository;
exports.userRepository = new UserRepository();
