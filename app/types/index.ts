export enum Role {
    ADNIN = "ADMIN",
    USER = "USER",
    MANAGER = "MANAGER",
    GUEST = "GUEST",
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    teamID?: string;
    team?:Team;
    createdAt: Date;
    updatedAt: Date;
}

export interface Team{
    id: string;
    name: string;
    description?: string | null;
    code: string;
    members: User[];
    createdAt: Date;
    updatedAt: Date;
}