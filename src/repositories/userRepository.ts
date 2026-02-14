import { db } from '../config/db';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';

export class UserRepository {
  async findAll(limit: number = 10, offset: number = 0) {
    return db.query.users.findMany({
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

  async findById(id: string) {
    return db.query.users.findFirst({
      where: eq(users.id, id),
      with: {
        role: true,
      },
      columns: {
        passwordHash: false,
      }
    });
  }

  async findByEmail(email: string) {
    return db.query.users.findFirst({
      where: eq(users.email, email),
      with: {
        role: true,
      },
    });
  }

  async create(data: typeof users.$inferInsert) {
    const result = await db.insert(users).values(data).returning();
    return result[0];
  }
}

export const userRepository = new UserRepository();
