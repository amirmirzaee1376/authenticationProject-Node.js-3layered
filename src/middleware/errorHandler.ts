import type { NextFunction, Request, Response } from 'express'
import Joi from 'joi'
import { isDev } from '../../env.ts'
import { APIError } from '../errors/APIError.ts'

const formatJoiErrors = (error: Joi.ValidationError) => {
  return error.details.reduce<Record<string, string[]>>((acc, detail) => {
    const key = detail.path.join('.') || 'value'

    if (!acc[key]) {
      acc[key] = []
    }

    acc[key].push(detail.message)

    return acc
  }, {})
}

export const notFoundHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  next(
    new APIError(
      `Route not found: ${req.method} ${req.originalUrl}`,
      404,
      'NotFoundError'
    )
  )
}

export const errorHandler = (
  err: Error | APIError | Joi.ValidationError,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (isDev()) {
    console.error(err)
  }

  let status = 500
  let message = 'Internal Server Error'
  let details: unknown = undefined

  if (err instanceof APIError) {
    status = err.status
    message = err.message
    details = err.details
  } else if (Joi.isError(err)) {
    status = 400
    message = 'Validation Error'
    details = formatJoiErrors(err)
  }

  return res.status(status).json({
    error: message,
    ...(details ? { details } : {}),
    ...(isDev() && err.stack ? { stack: err.stack } : {}),
  })
}