export class APIError extends Error {
  status: number
  details?: unknown
  isOperational: boolean

  constructor(
    message: string,
    status = 500,
    name = 'APIError',
    details?: unknown
  ) {
    super(message)

    this.name = name
    this.status = status
    this.details = details
    this.isOperational = true

    Error.captureStackTrace?.(this, this.constructor)
  }
}