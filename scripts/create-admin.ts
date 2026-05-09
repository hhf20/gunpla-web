import { PrismaClient } from '@prisma/client'

// Simple hash function for script (same as auth.ts)
function hashPassword(password: string): string {
  let hash = 0
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(16).padStart(16, '0')
}

const prisma = new PrismaClient()

async function main() {
  const username = process.argv[2] || 'admin'
  const password = process.argv[3] || 'admin123'
  const email = process.argv[4] || 'admin@example.com'

  console.log(`Creating admin user: ${username}`)

  try {
    // Check if user already exists
    const existing = await prisma.adminUser.findUnique({
      where: { username }
    })

    if (existing) {
      console.log(`User "${username}" already exists. Updating password...`)
      await prisma.adminUser.update({
        where: { username },
        data: {
          password: hashPassword(password)
        }
      })
      console.log('Password updated successfully!')
    } else {
      const user = await prisma.adminUser.create({
        data: {
          username,
          email,
          password: hashPassword(password),
          name: 'Administrator',
          role: 'admin'
        }
      })
      console.log('Admin user created successfully!')
      console.log(`Username: ${user.username}`)
      console.log(`Email: ${user.email}`)
    }

    console.log(`\nYou can now login at: http://localhost:3000/dashboard/login`)
    console.log(`Username: ${username}`)
    console.log(`Password: ${password}`)
  } catch (error) {
    console.error('Error creating admin:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

main()
