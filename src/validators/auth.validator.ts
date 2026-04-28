import Joi from 'joi'

export type RegisterInput = {
  email: string
  username: string
  password: string
  firstName?: string
  lastName?: string
}

export type LoginInput = {
  identifier: string
  password: string
}

export type ForgotPasswordInput = {
  email: string
}

export type ResetPasswordInput = {
  token: string
  password: string
}

export const registerSchema: Joi.ObjectSchema<RegisterInput> = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({
      'string.base': 'Email must be a string',
      'string.empty': 'Email is required',
      'string.email': 'Invalid email address',
      'any.required': 'Email is required',
    }),

  username: Joi.string()
    .trim()
    .min(3)
    .max(30)
    .required()
    .messages({
      'string.base': 'Username must be a string',
      'string.empty': 'Username is required',
      'string.min': 'Username must be at least 3 characters long',
      'string.max': 'Username must be at most 30 characters long',
      'any.required': 'Username is required',
    }),

  password: Joi.string()
    .min(8)
    .max(100)
    .required()
    .messages({
      'string.base': 'Password must be a string',
      'string.empty': 'Password is required',
      'string.min': 'Password must be at least 8 characters long',
      'string.max': 'Password must be at most 100 characters long',
      'any.required': 'Password is required',
    }),

  firstName: Joi.string()
    .trim()
    .min(1)
    .max(50)
    .optional()
    .messages({
      'string.base': 'First name must be a string',
      'string.empty': 'First name cannot be empty',
      'string.min': 'First name must be at least 1 character long',
      'string.max': 'First name must be at most 50 characters long',
    }),

  lastName: Joi.string()
    .trim()
    .min(1)
    .max(50)
    .optional()
    .messages({
      'string.base': 'Last name must be a string',
      'string.empty': 'Last name cannot be empty',
      'string.min': 'Last name must be at least 1 character long',
      'string.max': 'Last name must be at most 50 characters long',
    }),
})

export const loginSchema: Joi.ObjectSchema<LoginInput> = Joi.object({
  identifier: Joi.string()
    .trim()
    .min(3)
    .required()
    .messages({
      'string.base': 'Identifier must be a string',
      'string.empty': 'Email or username is required',
      'string.min': 'Email or username must be at least 3 characters long',
      'any.required': 'Email or username is required',
    }),

  password: Joi.string()
    .min(8)
    .max(100)
    .required()
    .messages({
      'string.base': 'Password must be a string',
      'string.empty': 'Password is required',
      'string.min': 'Password must be at least 8 characters long',
      'string.max': 'Password must be at most 100 characters long',
      'any.required': 'Password is required',
    }),
})

export const forgotPasswordSchema: Joi.ObjectSchema<ForgotPasswordInput> =
  Joi.object({
    email: Joi.string()
      .trim()
      .lowercase()
      .email()
      .required()
      .messages({
        'string.base': 'Email must be a string',
        'string.empty': 'Email is required',
        'string.email': 'Invalid email address',
        'any.required': 'Email is required',
      }),
  })

export const resetPasswordSchema: Joi.ObjectSchema<ResetPasswordInput> =
  Joi.object({
    token: Joi.string()
      .trim()
      .min(1)
      .required()
      .messages({
        'string.base': 'Reset token must be a string',
        'string.empty': 'Reset token is required',
        'string.min': 'Reset token is required',
        'any.required': 'Reset token is required',
      }),

    password: Joi.string()
      .min(8)
      .max(100)
      .required()
      .messages({
        'string.base': 'Password must be a string',
        'string.empty': 'Password is required',
        'string.min': 'Password must be at least 8 characters long',
        'string.max': 'Password must be at most 100 characters long',
        'any.required': 'Password is required',
      }),
  })