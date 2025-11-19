import { db } from './connections.ts'
import { users, habits, entries, tags, habitTags } from './schema.ts'

const seed = async () => {
  console.log('Starting database seeding...')

  try {
    console.log('Clearing existing data...')
    console.log('Deleting habit entries')
    await db.delete(entries)
    console.log('Deleting habit tags')
    await db.delete(habitTags)
    console.log('Deleting habits')
    await db.delete(habits)
    console.log('Deleting tags')
    await db.delete(tags)
    console.log('Deleting users')
    await db.delete(users)

    console.log('Creating demo users...')
    const [demoUser] = await db
      .insert(users)
      .values({
        email: 'demo@app.com',
        password: 'password',
        username: 'demouser',
        firstName: 'Demo',
        lastName: 'User',
      })
      .returning()

    console.log('Creating tags...')
    const [healthTag] = await db
      .insert(tags)
      .values([
        { name: 'Health', color: '#34D399' },
        { name: 'Productivity', color: '#60A5FA' },
      ])
      .returning()

    console.log('Creating demo habits...')
    const [exerciseHabit] = await db
      .insert(habits)
      .values({
        userId: demoUser.id,
        name: 'Exercise',
        description: 'Daily workout routine',
        frequency: 'daily',
        targetCount: 1,
      })
      .returning()

    // Step 5: Create many-to-many relationships
    await db
      .insert(habitTags)
      .values([{ habitId: exerciseHabit.id, tagId: healthTag.id }])

    // Step 6: Create historical completion data
    console.log('Adding completion entries...')
    const today = new Date()
    today.setHours(12, 0, 0, 0)

    // Exercise habit - completions for past 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)

      await db.insert(entries).values({
        habitId: exerciseHabit.id,
        completionDate: date,
        note: '',
      })
    }

    // Step 7: Test relational queries
    // console.log('\nTesting relational queries...')
    // const userWithHabits = await db.query.users.findFirst({
    //   where: (users, { eq }) => eq(users.email, 'demo@habittracker.com'),
    //   with: {
    //     habits: {
    //       with: {
    //         entries: true,
    //         habitTags: {
    //           with: { tag: true },
    //         },
    //       },
    //     },
    //   },
    // })

    console.log('Database seeded successfully!')
    console.log('\nSeed Summary:')
    // console.log(`- Demo user has ${userWithHabits?.habits.length || 0} habits`)
    console.log('\nLogin Credentials:')
    console.log(`Email: ${demoUser.email}`)
    console.log(`Password: ${demoUser.password}`)
  } catch (error) {
    console.error('Seed failed:', error)
    throw error
  }
}

// Run seed if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seed()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error)
      process.exit(1)
    })
}

export default seed
