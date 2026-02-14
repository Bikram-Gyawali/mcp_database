import { FastifyRequest, FastifyReply } from 'fastify';
import { userService } from '../services/userService';
import { z } from 'zod';

export class UserController {
  async list(req: FastifyRequest, reply: FastifyReply) {
    const querySchema = z.object({
      limit: z.coerce.number().min(1).max(100).default(10),
      offset: z.coerce.number().min(0).default(0),
    });
    
    const { limit, offset } = querySchema.parse(req.query);
    const data = await userService.getAllUsers(limit, offset);
    
    return { success: true, data };
  }

  async get(req: FastifyRequest, reply: FastifyReply) {
    const paramsSchema = z.object({
      id: z.string().uuid(),
    });
    
    const { id } = paramsSchema.parse(req.params);
    const data = await userService.getUserById(id);
    
    return { success: true, data };
  }

  async create(req: FastifyRequest, reply: FastifyReply) {
    // Basic validation, in real app more strict
    const bodySchema = z.object({
      email: z.string().email(),
      password: z.string().min(6),
      fullName: z.string().min(2),
      roleId: z.number(),
    });
    
    const body = bodySchema.parse(req.body);
    
    // transform password -> passwordHash (mock)
    const data = await userService.createUser({
      email: body.email,
      passwordHash: body.password, // In real app: hash it
      fullName: body.fullName,
      roleId: body.roleId,
    });
    
    reply.status(201).send({ success: true, data });
  }
}

export const userController = new UserController();
