import { Router } from 'express'
import { validateBody, validateParams } from '../middleware/validation.ts'
import { z } from 'zod'
import { authenticateToken } from '../middleware/auth.ts'
import {
  createHabit,
  getHabitById,
  getUserHabits,
  updateHabit,
} from '../controllers/habitController.ts'

const createHabitSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  frequency: z.string(),
  targetCount: z.number().min(1, 'Target count must be at least 1'),
  tagIds: z.array(z.string()).optional(),
})

const uuidSchema = z.object({
  id: z.string().uuid('Invalid habit ID format'),
})

const completeParamsSchema = z.object({
  id: z.string().min(1, 'Habit ID is required'),
})

const router = Router()

router.use(authenticateToken)

router.get('/', getUserHabits)

router.get('/:id', validateParams(uuidSchema), getHabitById)

router.patch('/:id', updateHabit)

router.get('/:id', (req, resp) => {
  resp.json({ message: 'Habit details' })
})

router.post('/', validateBody(createHabitSchema), createHabit)

router.put('/', (req, resp) => {
  resp.json({ message: 'Habit updated' }).status(201)
})

router.delete('/:id', (req, resp) => {
  resp.json({ message: 'Habit deleted' }).status(204)
})

router.post(
  '/:id/complete',
  validateParams(completeParamsSchema),
  validateBody(createHabitSchema),
  (req, resp) => {
    resp.json({ message: 'Habit completed' }).status(201)
  }
)

router.get('/:id/stats', (req, res) => {
  res.json({ message: `Get stats for habit ${req.params.id}` })
})

export default router
