import { sql } from 'drizzle-orm'
import { db } from '../../db/connection.ts'
import { users } from '../../db/schema.ts'

const truncateTestDatabase = async () => {
  await db.execute(sql`TRUNCATE TABLE ${users} RESTART IDENTITY CASCADE`)
}

export default async function globalSetup() {
  console.log('Setting up test database...')

  try {
    await truncateTestDatabase()
    console.log('Test database is ready')
  } catch (error) {
    console.error('Failed to setup test database')
    throw error
  }

  return async () => {
    try {
      await truncateTestDatabase()
      console.log('Test database cleaned up')
    } catch (error) {
      console.error('Failed to clean test database')
      throw error
    }
  }
}