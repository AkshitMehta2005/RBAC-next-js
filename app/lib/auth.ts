// auth healper functions for user authentication and authorization

import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { prisma } from "@/app/lib/db"
import { Role, User } from "@/app/types"
import { cookies } from "next/headers"

export const hashPassword = async (password: string) => {
  return await bcrypt.hash(password, 12)
}

export const comparePassword = async (password: string, hash: string) => {
  return await bcrypt.compare(password, hash)
}

export const generateToken = (userId: string) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET!, {
    expiresIn: "1h",
  })
}

export const verifyToken = (token: string) => {
  return jwt.verify(token, process.env.JWT_SECRET!) as { userId: string }
}

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const cookieStore = cookies()
    const token = (await cookieStore).get("token")?.value

    if (!token) return null

    const decode = verifyToken(token)

    const userFromDb = await prisma.user.findUnique({
      where: { id: decode.userId },
    })

    if (!userFromDb) return null

    const { password, ...user } = userFromDb // this is to remove the password from the user object

    return user as User
  } catch (error) {
    console.error("Error:", error)
    return null
  }
}


export const checkuserPermissions = async (user: User, requiredRole: Role):Promise<boolean> =>{
  const roleHierarchy = {
    [Role.ADNIN]: 3,
    [Role.MANAGER]: 2,
    [Role.USER]: 1,
    [Role.GUEST]: 0,  
  };  
  return roleHierarchy[user.role as Role] >= roleHierarchy[requiredRole]
}