import { Router } from 'express'
import { z } from 'zod'
import { validateBody, validateParams } from '../middleware/validation.ts'

const router = Router()

const createUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(1, 'Name is required'),
})

const userIdSchema = z.object({
  id: z.string().uuid('Invalid user ID format'),
})

router.get('/', (req, resp) => {
  resp.json({ message: 'List of users' })
})

router.get('/:id', validateParams(userIdSchema), (req, resp) => {
  resp.json({ message: 'User details' })
})

router.post('/', validateBody(createUserSchema), (req, resp) => {
  resp.json({ message: 'User created' }).status(201)
})

router.put('/', (req, resp) => {
  resp.json({ message: 'User updated' }).status(201)
})

router.delete('/:id', (req, resp) => {
  resp.json({ message: 'User deleted' }).status(204)
})

export default router
