import { NextResponse } from "next/server"

import { NextRequest } from "next/server"
import { getCurrentUser } from "@/app/lib/auth"         
import { prisma } from "../lib/db"
export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser()
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }
        return NextResponse.json(user)
    } catch (error) {
        console.error("Error:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }   


    const searchParams = request.nextUrl.searchParams
    const teamId = searchParams.get("teamId");
    const role = searchParams.get("role");

    // build where clause based on User role
    const where: Prisma.UserWhereInput ={      
        teamID: teamId ? teamId : undefined,
        role: role ? role : undefined,
    }
    if (user.role === Role.ADMIN) {
        // admin can see all users
    }
    else if(user.role === Role.MANAGER){
   // manager can see user in thier team and cross team users but not other managers
    where.OR = [{teamId:user.teamID}, {role:Role.User}];
    }
    else{
        // user can see only themselves can only see their teams
        where.teamID = user.teamID;
        where.role = {not: Role.ADMIN};
    }


    // additional filters for role
    if(user.role === Role.MANAGER){
        where.role = {not: Role.ADMIN};
    }
    else{
        where.role = {not: Role.MANAGER};
    }
}catch(error{

}
   
}   
