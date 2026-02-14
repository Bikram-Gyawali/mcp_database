"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRoutes = userRoutes;
const userController_1 = require("../controllers/userController");
async function userRoutes(fastify) {
    fastify.get('/', userController_1.userController.list);
    fastify.get('/:id', userController_1.userController.get);
    fastify.post('/', userController_1.userController.create);
}
