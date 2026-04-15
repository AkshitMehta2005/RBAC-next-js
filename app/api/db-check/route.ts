import { NextResponse } from "next/server"
import { checkDB } from "@/app/lib/db"

export async function GET() {
  const result = await checkDB()

  return NextResponse.json(result)
}