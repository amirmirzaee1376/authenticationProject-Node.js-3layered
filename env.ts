import { env as loadEnv } from 'custom-env'
import Joi from 'joi'

process.env.APP_STAGE = process.env.APP_STAGE || 'dev'

const appStage = process.env.APP_STAGE

if (appStage === 'dev') {
  loadEnv()
} else if (appStage === 'test') {
  loadEnv('test')
}

export type Env = {
  NODE_ENV: 'development' | 'test' | 'production'
  APP_STAGE: 'dev' | 'test' | 'production'
  PORT: number
  DATABASE_URL: string
  JWT_SECRET: string
  JWT_EXPIRES_IN: string
  BCRYPT_ROUNDS: number
  SMTP_HOST?: string
  SMTP_PORT?: number
  SMTP_USER?: string
  SMTP_PASS?: string
  MAIL_FROM?: string
  FRONTEND_URL: string
}

const envSchema = Joi.object<Env>({
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'production')
    .default('development'),

  APP_STAGE: Joi.string()
    .valid('dev', 'test', 'production')
    .default('dev'),

  PORT: Joi.number()
    .positive()
    .default(3000),

  DATABASE_URL: Joi.string()
    .uri({
      scheme: ['postgresql', 'postgres'],
    })
    .required()
    .messages({
      'any.required': 'DATABASE_URL is required',
      'string.uri': 'DATABASE_URL must be a valid PostgreSQL connection URL',
    }),

  JWT_SECRET: Joi.string()
    .min(32)
    .required()
    .messages({
      'any.required': 'JWT_SECRET is required',
      'string.min': 'JWT_SECRET must be at least 32 characters long',
    }),

  JWT_EXPIRES_IN: Joi.string()
    .default('7d'),

  BCRYPT_ROUNDS: Joi.number()
    .integer()
    .min(10)
    .max(20)
    .default(12),

  SMTP_HOST: Joi.string()
    .empty('')
    .optional(),

  SMTP_PORT: Joi.number()
    .positive()
    .empty('')
    .optional(),

  SMTP_USER: Joi.string()
    .empty('')
    .optional(),

  SMTP_PASS: Joi.string()
    .empty('')
    .optional(),

  MAIL_FROM: Joi.string()
    .email()
    .empty('')
    .optional(),

  FRONTEND_URL: Joi.string()
    .uri()
    .default('http://localhost:3000'),
})
  .unknown(true)

const { value, error } = envSchema.validate(process.env, {
  abortEarly: false,
  convert: true,
  stripUnknown: true,
})

if (error) {
  console.error('Invalid environment variables')

  const fieldErrors = error.details.reduce<Record<string, string[]>>(
    (acc, detail) => {
      const key = detail.path.join('.') || 'env'

      if (!acc[key]) {
        acc[key] = []
      }

      acc[key].push(detail.message)

      return acc
    },
    {}
  )

  console.error(JSON.stringify(fieldErrors, null, 2))

  process.exit(1)
}

const env = value as Env

export const isProd = () => env.APP_STAGE === 'production'
export const isDev = () => env.APP_STAGE === 'dev'
export const isTest = () => env.APP_STAGE === 'test'

export { env }
export default env