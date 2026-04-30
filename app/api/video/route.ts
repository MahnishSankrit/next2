import { PrismaPg } from "@prisma/adapter-pg";
import { NextResponse } from "next/server";
// import { PrismaClient } from "../../generated/prisma/client";
import { PrismaClient } from '@prisma/client';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
}

const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
})

export async function GET() {
    try {
        const videos = await prisma.video.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(videos);
    } catch {
        return NextResponse.json(
            { error: "Failed to fetch videos" },
            { status: 500 }
        );
    }
}
