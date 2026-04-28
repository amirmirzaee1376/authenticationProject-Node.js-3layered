import request from 'supertest'
import {
  describe,
  it,
  expect,
  afterEach,
  afterAll,
} from 'vitest'

import { app } from '../server.ts'
import { pool } from '../db/connection.ts'
import {
  createTestUser,
  cleanupDatabase,
} from './setup/dbHelpers.ts'

describe('Auth Routes', () => {
  afterEach(async () => {
    await cleanupDatabase()
  })

  afterAll(async () => {
    await cleanupDatabase()
    await pool.end()
  })

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200)

      expect(response.body.message).toBe('OK')
    })
  })

  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          username: 'testuser',
          password: 'password123',
          firstName: 'Amir',
          lastName: 'Test',
        })
        .expect(201)

      expect(response.body.message).toBe('Signed up successfully')
      expect(response.body.user).toBeDefined()
      expect(response.body.token).toBeDefined()

      expect(response.body.user.email).toBe('test@example.com')
      expect(response.body.user.username).toBe('testuser')
      expect(response.body.user.passwordHash).toBeUndefined()
      expect(response.body.user.resetPasswordTokenHash).toBeUndefined()
    })

    it('should reject duplicate email or username', async () => {
      await createTestUser({
        email: 'duplicate@example.com',
        username: 'duplicateuser',
      })

      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'duplicate@example.com',
          username: 'newusername',
          password: 'password123',
        })
        .expect(409)

      expect(response.body.error).toBe(
        'Email or username already exists'
      )
    })

    it('should reject invalid register input', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'wrong-email',
          username: 'ab',
          password: '123',
        })
        .expect(400)

      expect(response.body.error).toBe('Validation Error')
      expect(response.body.details).toBeDefined()
      expect(response.body.details.email).toBeDefined()
      expect(response.body.details.username).toBeDefined()
      expect(response.body.details.password).toBeDefined()
    })
  })

  describe('POST /api/auth/login', () => {
    it('should login existing user with email', async () => {
      const testUser = await createTestUser()

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          identifier: testUser.user.email,
          password: testUser.rawPassword,
        })
        .expect(200)

      expect(response.body.message).toBe('Logged in successfully')
      expect(response.body.token).toBeDefined()
      expect(response.body.user.email).toBe(testUser.user.email)
    })

    it('should login existing user with username', async () => {
      const testUser = await createTestUser()

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          identifier: testUser.user.username,
          password: testUser.rawPassword,
        })
        .expect(200)

      expect(response.body.message).toBe('Logged in successfully')
      expect(response.body.token).toBeDefined()
      expect(response.body.user.username).toBe(testUser.user.username)
    })

    it('should reject invalid credentials', async () => {
      const testUser = await createTestUser()

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          identifier: testUser.user.email,
          password: 'wrongpassword123',
        })
        .expect(401)

      expect(response.body.error).toBe('Invalid credentials')
    })

    it('should reject invalid login input', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          identifier: '',
          password: '123',
        })
        .expect(400)

      expect(response.body.error).toBe('Validation Error')
      expect(response.body.details).toBeDefined()
    })
  })

  describe('GET /api/auth/me', () => {
    it('should return current user when token is valid', async () => {
      const testUser = await createTestUser()

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${testUser.token}`)
        .expect(200)

      expect(response.body.user).toBeDefined()
      expect(response.body.user.email).toBe(testUser.user.email)
      expect(response.body.user.passwordHash).toBeUndefined()
    })

    it('should return 401 without token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .expect(401)

      expect(response.body.error).toBe('Unauthorized')
    })

    it('should return 403 with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(403)

      expect(response.body.error).toBe('Forbidden')
    })
  })

  describe('POST /api/auth/forgot-password', () => {
    it('should generate reset token for existing user', async () => {
      const testUser = await createTestUser()

      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({
          email: testUser.user.email,
        })
        .expect(200)

      expect(response.body.message).toBe(
        'Password reset token generated successfully'
      )
      expect(response.body.resetToken).toBeDefined()
      expect(response.body.expiresAt).toBeDefined()
    })

    it('should return generic message for non-existing email', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({
          email: 'not-found@example.com',
        })
        .expect(200)

      expect(response.body.message).toBe(
        'If that email exists, a reset token has been generated'
      )
      expect(response.body.resetToken).toBeUndefined()
    })

    it('should reject invalid forgot password input', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({
          email: 'wrong-email',
        })
        .expect(400)

      expect(response.body.error).toBe('Validation Error')
      expect(response.body.details.email).toBeDefined()
    })
  })

  describe('POST /api/auth/reset-password', () => {
    it('should reset the password successfully', async () => {
      const testUser = await createTestUser()

      const forgotResponse = await request(app)
        .post('/api/auth/forgot-password')
        .send({
          email: testUser.user.email,
        })
        .expect(200)

      const resetToken = forgotResponse.body.resetToken

      expect(resetToken).toBeDefined()

      const resetResponse = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: resetToken,
          password: 'newpassword123',
        })
        .expect(200)

      expect(resetResponse.body.message).toBe(
        'Password successfully reset'
      )

      await request(app)
        .post('/api/auth/login')
        .send({
          identifier: testUser.user.email,
          password: testUser.rawPassword,
        })
        .expect(401)

      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          identifier: testUser.user.email,
          password: 'newpassword123',
        })
        .expect(200)

      expect(loginResponse.body.token).toBeDefined()
      expect(loginResponse.body.user.email).toBe(testUser.user.email)
    })

    it('should reject invalid reset token', async () => {
      const response = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: 'invalid-token',
          password: 'newpassword123',
        })
        .expect(400)

      expect(response.body.error).toBe('Invalid reset token')
    })

    it('should reject reused reset token', async () => {
      const testUser = await createTestUser()

      const forgotResponse = await request(app)
        .post('/api/auth/forgot-password')
        .send({
          email: testUser.user.email,
        })
        .expect(200)

      const resetToken = forgotResponse.body.resetToken

      await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: resetToken,
          password: 'newpassword123',
        })
        .expect(200)

      const response = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: resetToken,
          password: 'anotherpassword123',
        })
        .expect(400)

      expect(response.body.error).toBe('Invalid reset token')
    })

    it('should reject invalid reset password input', async () => {
      const response = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: '',
          password: '123',
        })
        .expect(400)

      expect(response.body.error).toBe('Validation Error')
      expect(response.body.details).toBeDefined()
    })
  })

  describe('POST /api/auth/logout', () => {
    it('should logout successfully', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .expect(200)

      expect(response.body.message).toBe('Logged out successfully')
    })
  })

  describe('Unknown Routes', () => {
    it('should return 404 for unknown route', async () => {
      const response = await request(app)
        .get('/api/auth/wrong-route')
        .expect(404)

      expect(response.body.error).toBe(
        'Route not found: GET /api/auth/wrong-route'
      )
    })
  })
})