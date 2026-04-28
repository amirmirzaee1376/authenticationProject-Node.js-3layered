import type { NextFunction, Request, Response } from 'express'
import { APIError } from '../errors/APIError.ts'
import { AuthService } from '../services/auth.service.ts'
import { UserRepository } from '../repositories/user.repository.ts'
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from '../validators/auth.validator.ts'

const userRepository = new UserRepository()
const authService = new AuthService(userRepository)

export const registerUser = async (
  req: Request<Record<string, never>, unknown, RegisterInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await authService.register(req.body)

    res.status(201).json(result)
  } catch (error) {
    next(error)
  }
}

export const loginUser = async (
  req: Request<Record<string, never>, unknown, LoginInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await authService.login(req.body)

    res.status(200).json(result)
  } catch (error) {
    next(error)
  }
}

export const logoutUser = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = authService.logout()

    res.status(200).json(result)
  } catch (error) {
    next(error)
  }
}

export const forgotPassword = async (
  req: Request<Record<string, never>, unknown, ForgotPasswordInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await authService.forgotPassword(req.body)

    res.status(200).json(result)
  } catch (error) {
    next(error)
  }
}

export const resetPassword = async (
  req: Request<Record<string, never>, unknown, ResetPasswordInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await authService.resetPassword(req.body)

    res.status(200).json(result)
  } catch (error) {
    next(error)
  }
}

export const getCurrentUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      throw new APIError('Unauthorized', 401, 'UnauthorizedError')
    }

    const result = await authService.getCurrentUser(req.user.id)

    res.status(200).json(result)
  } catch (error) {
    next(error)
  }
}