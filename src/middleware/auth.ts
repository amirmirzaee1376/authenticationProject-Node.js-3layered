import type { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../utils/jwt.ts'
import { APIError } from '../errors/APIError.ts'

const extractBearerToken = (authHeader?: string): string | null => {
  if (!authHeader) return null

  const [scheme, token] = authHeader.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return null
  }

  return token
}

export const authenticateToken = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const token = extractBearerToken(req.headers.authorization)

    if (!token) {
      throw new APIError('Unauthorized', 401, 'UnauthorizedError')
    }

    const payload = await verifyToken(token)

    req.user = payload

    next()
  } catch (error) {
    if (error instanceof APIError) {
      return next(error)
    }

    return next(new APIError('Forbidden', 403, 'ForbiddenError'))
  }
}