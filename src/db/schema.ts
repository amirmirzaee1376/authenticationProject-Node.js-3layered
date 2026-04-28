import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  uuid,
} from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),

  email: text('email').notNull().unique(),
  username: text('username').notNull().unique(),

  passwordHash: text('password_hash').notNull(),

  firstName: text('first_name'),
  lastName: text('last_name'),

  isVerified: boolean('is_verified').notNull().default(false),

  resetPasswordTokenHash: text('reset_password_token_hash'),

  resetPasswordTokenExpiresAt: timestamp('reset_password_token_expires_at', {
    withTimezone: true,
  }),

  tokenVersion: integer('token_version').notNull().default(0),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  })
    .notNull()
    .defaultNow(),

  updatedAt: timestamp('updated_at', {
    withTimezone: true,
  })
    .notNull()
    .defaultNow(),
})

export type UserRecord = typeof users.$inferSelect
export type NewUserRecord = typeof users.$inferInsert