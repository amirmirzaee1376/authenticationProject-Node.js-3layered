import type { Request, Response, NextFunction } from 'express'
import type Joi from 'joi'
import { APIError } from '../errors/APIError.ts'

const formatJoiErrors = (error: Joi.ValidationError) => {
  return error.details.reduce<Record<string, string[]>>((acc, detail) => {
    const key = detail.path.join('.') || 'body'

    if (!acc[key]) {
      acc[key] = []
    }

    acc[key].push(detail.message)

    return acc
  }, {})
}

export const validateBody =
  <T>(schema: Joi.ObjectSchema<T>) =>
  (req: Request, _res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    })

    if (error) {
      return next(
        new APIError(
          'Validation Error',
          400,
          'ValidationError',
          formatJoiErrors(error)
        )
      )
    }

    req.body = value

    next()
  }