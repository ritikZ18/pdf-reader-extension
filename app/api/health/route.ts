import { NextResponse } from "next/server";

export async function GET() {
    return NextResponse.json(
        {
            status: "healthy",
            service: "zero-pdf-api",
            timestamp: new Date().toISOString(),
        },
        { status: 200 }
    );
}
