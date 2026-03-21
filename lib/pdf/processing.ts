import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { ColorPreset } from "../presets";

/**
 * Converts hex color string to normalized RGB values (0-1)
 */
function hexToRgb(hex: string) {
    // Handle short hex like #fff
    let sanitized = hex.replace("#", "");
    if (sanitized.length === 3) {
        sanitized = sanitized[0] + sanitized[0] + sanitized[1] + sanitized[1] + sanitized[2] + sanitized[2];
    }
    const r = parseInt(sanitized.slice(0, 2), 16) / 255;
    const g = parseInt(sanitized.slice(2, 4), 16) / 255;
    const b = parseInt(sanitized.slice(4, 6), 16) / 255;
    return { r, g, b };
}

/**
 * Applies a color tint overlay to each page of a PDF document
 */
export async function applyColorTint(
    buffer: ArrayBuffer,
    preset: ColorPreset,
    onProgress?: (progress: number) => void
): Promise<ArrayBuffer> {
    // Clone buffer to prevent detachment
    const copy = buffer.slice(0);
    const pdfDoc = await PDFDocument.load(copy);
    const pages = pdfDoc.getPages();
    const { r, g, b } = hexToRgb(preset.hexTint);

    for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const { width, height } = page.getSize();

        // Add a rectangle over the entire page with the tint color
        page.drawRectangle({
            x: 0,
            y: 0,
            width,
            height,
            color: rgb(r, g, b),
            opacity: preset.tintOpacity,
        });

        if (onProgress) {
            onProgress(Math.round(((i + 1) / pages.length) * 100));
        }
    }

    const savedBytes = await pdfDoc.save();
    return savedBytes.buffer as ArrayBuffer;
}

/**
 * Generates a 2-up book layout PDF from a single-page PDF
 */
export async function applyBookLayout(
    buffer: ArrayBuffer,
    onProgress?: (progress: number) => void
): Promise<ArrayBuffer> {
    // Clone buffer to prevent detachment
    const copy = buffer.slice(0);
    const srcDoc = await PDFDocument.load(copy);
    const destDoc = await PDFDocument.create();
    const font = await destDoc.embedFont(StandardFonts.Helvetica);

    const srcPages = srcDoc.getPages();
    const numSrcPages = srcPages.length;

    for (let i = 0; i < numSrcPages; i += 2) {
        const leftPage = srcPages[i];
        const rightPage = i + 1 < numSrcPages ? srcPages[i + 1] : null;

        const leftSize = leftPage.getSize();
        const rightSize = rightPage ? rightPage.getSize() : leftSize;

        const spreadWidth = leftSize.width + rightSize.width;
        const spreadHeight = Math.max(leftSize.height, rightSize.height);

        const destPage = destDoc.addPage([spreadWidth, spreadHeight]);

        // Embed source pages
        const [embeddedLeft] = await destDoc.embedPages([leftPage]);
        destPage.drawPage(embeddedLeft, {
            x: 0,
            y: 0,
            width: leftSize.width,
            height: leftSize.height,
        });

        // Add page number for left side
        const leftPageNum = (i + 1).toString();
        const leftTextWidth = font.widthOfTextAtSize(leftPageNum, 10);
        destPage.drawText(leftPageNum, {
            x: leftSize.width / 2 - leftTextWidth / 2,
            y: 15,
            size: 10,
            font,
            color: rgb(0.3, 0.3, 0.3),
        });

        if (rightPage) {
            const [embeddedRight] = await destDoc.embedPages([rightPage]);
            destPage.drawPage(embeddedRight, {
                x: leftSize.width,
                y: 0,
                width: rightSize.width,
                height: rightSize.height,
            });

            // Add page number for right side
            const rightPageNum = (i + 2).toString();
            const rightTextWidth = font.widthOfTextAtSize(rightPageNum, 10);
            destPage.drawText(rightPageNum, {
                x: leftSize.width + (rightSize.width / 2) - (rightTextWidth / 2),
                y: 15,
                size: 10,
                font,
                color: rgb(0.3, 0.3, 0.3),
            });
        }

        if (onProgress) {
            onProgress(Math.round(((i + 2) / numSrcPages) * 100));
        }
    }

    const savedBytes = await destDoc.save();
    return savedBytes.buffer as ArrayBuffer;
}

/**
 * Both applies a color tint and generates a book layout spread
 */
export async function applyBoth(
    buffer: ArrayBuffer,
    preset: ColorPreset,
    onProgress?: (progress: number) => void
): Promise<ArrayBuffer> {
    const tintedBuffer = await applyColorTint(buffer, preset, (p) => onProgress?.(p * 0.5));
    return await applyBookLayout(tintedBuffer, (p) => onProgress?.(50 + p * 0.5));
}
