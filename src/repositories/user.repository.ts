import { eq, or } from 'drizzle-orm'
import { db } from '../db/connection.ts'
import { users, type NewUserRecord, type UserRecord } from '../db/schema.ts'

export type CreateUserData = Pick<
  NewUserRecord,
  'email' | 'username' | 'passwordHash' | 'firstName' | 'lastName'
>

export interface UserRepositoryContract {
  findById(id: string): Promise<UserRecord | undefined>

  findByEmail(email: string): Promise<UserRecord | undefined>

  findByIdentifier(identifier: string): Promise<UserRecord | undefined>

  findByEmailOrUsername(
    email: string,
    username: string
  ): Promise<UserRecord | undefined>

  create(data: CreateUserData): Promise<UserRecord>

  setResetPasswordToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date
  ): Promise<void>

  findByResetPasswordTokenHash(
    tokenHash: string
  ): Promise<UserRecord | undefined>

  updatePasswordAndClearResetToken(
    userId: string,
    passwordHash: string,
    nextTokenVersion: number
  ): Promise<void>
}

export class UserRepository implements UserRepositoryContract {
  async findById(id: string): Promise<UserRecord | undefined> {
    return db.query.users.findFirst({
      where: eq(users.id, id),
    })
  }

  async findByEmail(email: string): Promise<UserRecord | undefined> {
    return db.query.users.findFirst({
      where: eq(users.email, email),
    })
  }

  async findByIdentifier(identifier: string): Promise<UserRecord | undefined> {
    return db.query.users.findFirst({
      where: or(eq(users.email, identifier), eq(users.username, identifier)),
    })
  }

  async findByEmailOrUsername(
    email: string,
    username: string
  ): Promise<UserRecord | undefined> {
    return db.query.users.findFirst({
      where: or(eq(users.email, email), eq(users.username, username)),
    })
  }

  async create(data: CreateUserData): Promise<UserRecord> {
    const [createdUser] = await db.insert(users).values(data).returning()

    return createdUser
  }

  async setResetPasswordToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date
  ): Promise<void> {
    await db
      .update(users)
      .set({
        resetPasswordTokenHash: tokenHash,
        resetPasswordTokenExpiresAt: expiresAt,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
  }

  async findByResetPasswordTokenHash(
    tokenHash: string
  ): Promise<UserRecord | undefined> {
    return db.query.users.findFirst({
      where: eq(users.resetPasswordTokenHash, tokenHash),
    })
  }

  async updatePasswordAndClearResetToken(
    userId: string,
    passwordHash: string,
    nextTokenVersion: number
  ): Promise<void> {
    await db
      .update(users)
      .set({
        passwordHash,
        resetPasswordTokenHash: null,
        resetPasswordTokenExpiresAt: null,
        tokenVersion: nextTokenVersion,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
  }
}