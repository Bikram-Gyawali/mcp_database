import { userRepository } from '../repositories/userRepository';
import { users } from '../db/schema';

export class UserService {
  async getAllUsers(limit: number, offset: number) {
    return userRepository.findAll(limit, offset);
  }

  async getUserById(id: string) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw { statusCode: 404, message: 'User not found' };
    }
    return user;
  }

  async createUser(data: typeof users.$inferInsert) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) {
      throw { statusCode: 409, message: 'Email already exists' };
    }
    const newUser = await userRepository.create(data);
    const { passwordHash, ...safeUser } = newUser;
    return safeUser;
  }
}

export const userService = new UserService();
