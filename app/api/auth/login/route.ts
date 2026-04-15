import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/app/lib/db"
import { generateToken, comparePassword } from "@/app/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    // ✅ Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      )
    }

    // ✅ Find user
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        team: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // ✅ Check password
    const isPasswordValid = await comparePassword(
      password,
      user.password
    )

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid password" },
        { status: 401 }
      )
    }

    // ✅ Remove password before sending
    const { password: _, ...safeUser } = user

    // ✅ Generate token
    const token = generateToken(user.id)

    // ✅ Create response
    const response = NextResponse.json(
      {
        message: "Logged in successfully",
        user: safeUser,
      },
      { status: 200 }
    )

    // ✅ Set cookie
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",    
    })  

    return response     

  } catch (error: any) {
    console.error("FULL ERROR:", error)

    return NextResponse.json(
      {
        error: error.message || "Login failed",
      },
      { status: 500 }
    )
  }
}