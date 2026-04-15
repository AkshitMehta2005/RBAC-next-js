import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/app/lib/db"
import { hashPassword, generateToken } from "@/app/lib/auth"
import { Role } from "@/generated/prisma/client"

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, teamcode } = await request.json()

    // ✅ Validate required fields (teamcode optional)
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // ✅ Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 409 }
      )
    }

    // ✅ Handle team (optional)
    let teamId: string | undefined = undefined

    if (teamcode) {
      const team = await prisma.team.findUnique({
        where: { code: teamcode },
      })

      if (!team) {
        return NextResponse.json(
          { error: "Team not found" },
          { status: 404 }
        )
      }

      teamId = team.id
    }

    // ✅ Hash password
    const hashedPassword = await hashPassword(password)

    // ✅ First user becomes admin
    const countUser = await prisma.user.count()
    const role = countUser === 0 ? Role.ADMIN : Role.USER

    // ✅ Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        teamId, // may be undefined
      },
      include: {
        team: true,
      },
    })

    // ✅ Generate token
    const token = generateToken(user.id)

    // ✅ Create response
    const res = NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          team: user.team,
        },
      },
      { status: 201 }
    )

    // ✅ Set cookie
    res.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: "/",
    })

    return res

  } catch (error: any) {
    console.error("FULL ERROR:", error)

    return NextResponse.json(
      {
        error: error.message || "Failed to register user",
      },
      { status: 500 }
    )
  }
}