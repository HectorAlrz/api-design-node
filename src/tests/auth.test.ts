import request from 'supertest'
import app from '../server.ts'
import env from '../../env.ts'
import {
  createTestHabit,
  cleanupDatabase,
  createTestUser,
} from './helpers/dbHelpers.ts'

describe('Authentication Endpoints', () => {
  afterEach(async () => {
    await cleanupDatabase()
  })

  describe('POST /api/auth/register', async () => {
    it('should register a new user with valid data', async () => {
      const userData = {
        email: 'testemail@example.com',
        username: 'usertest',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      }

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)

      expect(response.body).toHaveProperty('user')
      expect(response.body).toHaveProperty('token')
      expect(response.body.user).not.toHaveProperty('password')
    })
  })

  describe('POST /api/auth/login', async () => {
    it('should login an existing user with valid credentials', async () => {
      const testUser = await createTestUser()

      const userCredentials = {
        email: testUser.user.email,
        password: testUser.rawPassword,
      }

      const response = await request(app)
        .post('/api/auth/login')
        .send(userCredentials)
        .expect(201)

      expect(response.body).toHaveProperty('message')
      expect(response.body).toHaveProperty('user')
      expect(response.body).toHaveProperty('token')
      expect(response.body.user).not.toHaveProperty('password')
    })
  })
})
