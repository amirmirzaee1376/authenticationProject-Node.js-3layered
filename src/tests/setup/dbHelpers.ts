import { db } from '../../db/connection.ts'
import { users, type NewUserRecord } from '../../db/schema.ts'
import { hashPassword } from '../../utils/passwords.ts'
import { generateToken } from '../../utils/jwt.ts'

type CreateTestUserInput = Partial<Omit<NewUserRecord, 'passwordHash'>> & {
  rawPassword?: string
}

const createUniqueValue = (prefix: string) => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export const createTestUser = async (
  userData: CreateTestUserInput = {}
) => {
  const rawPassword = userData.rawPassword ?? 'adminpassword1234'
  const passwordHash = await hashPassword(rawPassword)

  const defaultData: NewUserRecord = {
    email: userData.email ?? `${createUniqueValue('test')}@example.com`,
    username: userData.username ?? createUniqueValue('testuser'),
    passwordHash,
    firstName: userData.firstName ?? 'Test',
    lastName: userData.lastName ?? 'User',
    isVerified: userData.isVerified ?? false,
    resetPasswordTokenHash: userData.resetPasswordTokenHash ?? null,
    resetPasswordTokenExpiresAt:
      userData.resetPasswordTokenExpiresAt ?? null,
    tokenVersion: userData.tokenVersion ?? 0,
  }

  const [user] = await db
    .insert(users)
    .values(defaultData)
    .returning()

  const token = await generateToken({
    id: user.id,
    email: user.email,
    username: user.username,
    tokenVersion: user.tokenVersion,
  })

  return {
    user,
    token,
    rawPassword,
  }
}

export const cleanupDatabase = async () => {
  await db.delete(users)
}