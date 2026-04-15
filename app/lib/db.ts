// app/lib/db.ts

import { PrismaClient } from "@/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"

// Create Prisma client
function createDB() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,

    // Needed for Supabase / cloud DB
    ssl: {
      rejectUnauthorized: false,
    },
  })

  const adapter = new PrismaPg(pool)

  return new PrismaClient({ adapter })
}

// Use single instance (fix multiple connections issue)
const globalAny = global as any

export const prisma = globalAny.prisma || createDB()

if (process.env.NODE_ENV !== "production") {
  globalAny.prisma = prisma
}

// Simple DB check
export async function checkDB() {
  try {
    await prisma.$queryRaw`SELECT 1`
    return "✅ DB Connected"
  } catch (err) {
    return "❌ DB Not Connected"
  }
}