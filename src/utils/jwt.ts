import { SignJWT, jwtVerify, type JWTPayload } from 'jose'
import env from '../../env.ts'

export interface JwtPayload extends JWTPayload {
  id: string
  email: string
  username: string
  tokenVersion: number
}

const secretKey = new TextEncoder().encode(env.JWT_SECRET)

const isJwtPayload = (payload: JWTPayload): payload is JwtPayload => {
  return (
    typeof payload.id === 'string' &&
    typeof payload.email === 'string' &&
    typeof payload.username === 'string' &&
    typeof payload.tokenVersion === 'number'
  )
}

export const generateToken = async (
  payload: JwtPayload
): Promise<string> => {
  return new SignJWT({
    id: payload.id,
    email: payload.email,
    username: payload.username,
    tokenVersion: payload.tokenVersion,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(env.JWT_EXPIRES_IN)
    .sign(secretKey)
}

export const verifyToken = async (token: string): Promise<JwtPayload> => {
  const { payload } = await jwtVerify(token, secretKey)

  if (!isJwtPayload(payload)) {
    throw new Error('Invalid token payload')
  }

  return payload
}