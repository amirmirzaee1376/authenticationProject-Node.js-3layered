import { APIError } from '../errors/APIError.ts'
import type { UserRecord } from '../db/schema.ts'
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from '../validators/auth.validator.ts'
import type { UserRepositoryContract } from '../repositories/user.repository.ts'
import { hashPassword, comparePassword } from '../utils/passwords.ts'
import { generateToken } from '../utils/jwt.ts'
import {
  createResetTokenPair,
  hashResetToken,
} from '../utils/tokenUtils.ts'

export type PublicUser = {
  id: string
  email: string
  username: string
  firstName: string | null
  lastName: string | null
  isVerified: boolean
  createdAt: Date
  updatedAt: Date
}

const toPublicUser = (user: UserRecord): PublicUser => {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

export class AuthService {
  private readonly userRepository: UserRepositoryContract

  constructor(userRepository: UserRepositoryContract) {
    this.userRepository = userRepository
  }

  async register(input: RegisterInput) {
    const existingUser = await this.userRepository.findByEmailOrUsername(
      input.email,
      input.username
    )

    if (existingUser) {
      throw new APIError(
        'Email or username already exists',
        409,
        'ConflictError'
      )
    }

    const passwordHash = await hashPassword(input.password)

    const newUser = await this.userRepository.create({
      email: input.email,
      username: input.username,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
    })

    const token = await generateToken({
      id: newUser.id,
      email: newUser.email,
      username: newUser.username,
      tokenVersion: newUser.tokenVersion,
    })

    return {
      message: 'Signed up successfully',
      user: toPublicUser(newUser),
      token,
    }
  }

  async login(input: LoginInput) {
    const user = await this.userRepository.findByIdentifier(input.identifier)

    if (!user) {
      throw new APIError('Invalid credentials', 401, 'UnauthorizedError')
    }

    const isValidPassword = await comparePassword(
      input.password,
      user.passwordHash
    )

    if (!isValidPassword) {
      throw new APIError('Invalid credentials', 401, 'UnauthorizedError')
    }

    const token = await generateToken({
      id: user.id,
      email: user.email,
      username: user.username,
      tokenVersion: user.tokenVersion,
    })

    return {
      message: 'Logged in successfully',
      user: toPublicUser(user),
      token,
    }
  }

  logout() {
    return {
      message: 'Logged out successfully',
    }
  }

  async forgotPassword(input: ForgotPasswordInput) {
    const user = await this.userRepository.findByEmail(input.email)

    if (!user) {
      return {
        message: 'If that email exists, a reset token has been generated',
      }
    }

    const { resetToken, resetTokenHash } = createResetTokenPair()

    const expiresAt = new Date(Date.now() + 1000 * 60 * 15)

    await this.userRepository.setResetPasswordToken(
      user.id,
      resetTokenHash,
      expiresAt
    )

    return {
      message: 'Password reset token generated successfully',
      resetToken,
      expiresAt,
    }
  }

  async resetPassword(input: ResetPasswordInput) {
    const resetTokenHash = hashResetToken(input.token)

    const user =
      await this.userRepository.findByResetPasswordTokenHash(resetTokenHash)

    if (!user) {
      throw new APIError('Invalid reset token', 400, 'BadRequestError')
    }

    if (
      !user.resetPasswordTokenExpiresAt ||
      user.resetPasswordTokenExpiresAt < new Date()
    ) {
      throw new APIError('Reset token has expired', 400, 'BadRequestError')
    }

    const passwordHash = await hashPassword(input.password)

    await this.userRepository.updatePasswordAndClearResetToken(
      user.id,
      passwordHash,
      user.tokenVersion + 1
    )

    return {
      message: 'Password successfully reset',
    }
  }

  async getCurrentUser(userId: string) {
    const user = await this.userRepository.findById(userId)

    if (!user) {
      throw new APIError('User not found', 404, 'NotFoundError')
    }

    return {
      user: toPublicUser(user),
    }
  }
}