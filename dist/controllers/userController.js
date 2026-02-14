"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userController = exports.UserController = void 0;
const userService_1 = require("../services/userService");
const zod_1 = require("zod");
class UserController {
    async list(req, reply) {
        const querySchema = zod_1.z.object({
            limit: zod_1.z.coerce.number().min(1).max(100).default(10),
            offset: zod_1.z.coerce.number().min(0).default(0),
        });
        const { limit, offset } = querySchema.parse(req.query);
        const data = await userService_1.userService.getAllUsers(limit, offset);
        return { success: true, data };
    }
    async get(req, reply) {
        const paramsSchema = zod_1.z.object({
            id: zod_1.z.string().uuid(),
        });
        const { id } = paramsSchema.parse(req.params);
        const data = await userService_1.userService.getUserById(id);
        return { success: true, data };
    }
    async create(req, reply) {
        // Basic validation, in real app more strict
        const bodySchema = zod_1.z.object({
            email: zod_1.z.string().email(),
            password: zod_1.z.string().min(6),
            fullName: zod_1.z.string().min(2),
            roleId: zod_1.z.number(),
        });
        const body = bodySchema.parse(req.body);
        // transform password -> passwordHash (mock)
        const data = await userService_1.userService.createUser({
            email: body.email,
            passwordHash: body.password, // In real app: hash it
            fullName: body.fullName,
            roleId: body.roleId,
        });
        reply.status(201).send({ success: true, data });
    }
}
exports.UserController = UserController;
exports.userController = new UserController();
