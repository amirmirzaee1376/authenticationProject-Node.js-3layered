import { randomBytes, createHash } from 'node:crypto'

const RESET_TOKEN_BYTES = 32

export const generateResetToken = (): string => {
  return randomBytes(RESET_TOKEN_BYTES).toString('hex')
}

export const hashResetToken = (token: string): string => {
  return createHash('sha256').update(token).digest('hex')
}

export const createResetTokenPair = (): {
  resetToken: string
  resetTokenHash: string
} => {
  const resetToken = generateResetToken()
  const resetTokenHash = hashResetToken(resetToken)

  return {
    resetToken,
    resetTokenHash,
  }
}