import { NextResponse } from "next/server";

export async function GET() {
    const memoryUsage = process.memoryUsage();

    return NextResponse.json(
        {
            status: "healthy",
            service: "zero-pdf",
            timestamp: new Date().toISOString(),
            uptime: Math.floor(process.uptime()),
            memoryMB: Math.round(memoryUsage.heapUsed / 1024 / 1024),
            totalMemoryMB: Math.round(memoryUsage.rss / 1024 / 1024),
        },
        { status: 200 }
    );
}
