"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = exports.UserService = void 0;
const userRepository_1 = require("../repositories/userRepository");
class UserService {
    async getAllUsers(limit, offset) {
        return userRepository_1.userRepository.findAll(limit, offset);
    }
    async getUserById(id) {
        const user = await userRepository_1.userRepository.findById(id);
        if (!user) {
            throw { statusCode: 404, message: 'User not found' };
        }
        return user;
    }
    async createUser(data) {
        const existing = await userRepository_1.userRepository.findByEmail(data.email);
        if (existing) {
            throw { statusCode: 409, message: 'Email already exists' };
        }
        const newUser = await userRepository_1.userRepository.create(data);
        const { passwordHash, ...safeUser } = newUser;
        return safeUser;
    }
}
exports.UserService = UserService;
exports.userService = new UserService();
