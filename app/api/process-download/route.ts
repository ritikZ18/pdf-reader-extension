import { NextRequest, NextResponse } from "next/server";
import { applyColorTint, applyBookLayout, applyBoth } from "@/lib/pdf/processing";
import { getPresetById } from "@/lib/presets";

export async function POST(request: NextRequest) {
    try {
        // Check allowed origin
        const origin = request.headers.get("origin") || "";
        const allowedOrigin = process.env.ALLOWED_ORIGIN || "*";

        if (allowedOrigin !== "*" && origin !== allowedOrigin) {
            return NextResponse.json(
                { error: "Origin not allowed" },
                { status: 403 }
            );
        }

        // Read PDF bytes from request body
        const buffer = await request.arrayBuffer();

        if (!buffer || buffer.byteLength === 0) {
            return NextResponse.json(
                { error: "No PDF data provided" },
                { status: 400 }
            );
        }

        // Read extraction parameters from headers
        const presetId = request.headers.get("X-Preset-Id") || "default";
        const downloadOption = request.headers.get("X-Download-Option") || "color";
        const preset = getPresetById(presetId);

        let processedBuffer: ArrayBuffer;

        if (downloadOption === "color") {
            processedBuffer = await applyColorTint(buffer, preset);
        } else if (downloadOption === "book") {
            processedBuffer = await applyBookLayout(buffer);
        } else {
            processedBuffer = await applyBoth(buffer, preset);
        }

        // Return processed PDF
        return new NextResponse(processedBuffer, {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": "attachment",
                "Access-Control-Allow-Origin": allowedOrigin,
                "Access-Control-Allow-Methods": "POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type, X-Preset-Id, X-Download-Option",
                "Access-Control-Expose-Headers": "Content-Disposition",
            },
        });
    } catch (error) {
        console.error("PDF processing error:", error);
        return NextResponse.json(
            { error: "Processing failed" },
            { status: 500 }
        );
    }
}

export async function OPTIONS(request: NextRequest) {
    const allowedOrigin = process.env.ALLOWED_ORIGIN || "*";
    const origin = request.headers.get("origin") || "";

    return new NextResponse(null, {
        status: 204,
        headers: {
            "Access-Control-Allow-Origin":
                allowedOrigin !== "*" && origin === allowedOrigin
                    ? allowedOrigin
                    : allowedOrigin,
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, X-Preset-Id, X-Download-Option",
            "Access-Control-Max-Age": "86400",
        },
    });
}
