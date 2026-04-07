import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { ColorPreset } from "@/utils/presets";

function hexToRgb(hex: string) {
  let sanitized = hex.replace("#", "");
  if (sanitized.length === 3) {
    sanitized = sanitized.split("").map((char) => char + char).join("");
  }
  return {
    r: parseInt(sanitized.slice(0, 2), 16) / 255,
    g: parseInt(sanitized.slice(2, 4), 16) / 255,
    b: parseInt(sanitized.slice(4, 6), 16) / 255
  };
}

function exactArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

export async function applyColorTint(
  buffer: ArrayBuffer,
  preset: ColorPreset,
  onProgress?: (progress: number) => void
): Promise<ArrayBuffer> {
  const pdfDoc = await PDFDocument.load(buffer.slice(0));
  const pages = pdfDoc.getPages();
  const { r, g, b } = hexToRgb(preset.hexTint);

  for (let index = 0; index < pages.length; index += 1) {
    const page = pages[index];
    const { width, height } = page.getSize();
    page.drawRectangle({ x: 0, y: 0, width, height, color: rgb(r, g, b), opacity: preset.tintOpacity });
    onProgress?.(Math.round(((index + 1) / pages.length) * 100));
  }

  return exactArrayBuffer(await pdfDoc.save());
}

export async function applyBookLayout(buffer: ArrayBuffer, onProgress?: (progress: number) => void): Promise<ArrayBuffer> {
  const srcDoc = await PDFDocument.load(buffer.slice(0));
  const destDoc = await PDFDocument.create();
  const font = await destDoc.embedFont(StandardFonts.Helvetica);
  const srcPages = srcDoc.getPages();

  for (let index = 0; index < srcPages.length; index += 2) {
    const leftPage = srcPages[index];
    const rightPage = index + 1 < srcPages.length ? srcPages[index + 1] : null;
    const leftSize = leftPage.getSize();
    const rightSize = rightPage ? rightPage.getSize() : leftSize;
    const destPage = destDoc.addPage([leftSize.width + rightSize.width, Math.max(leftSize.height, rightSize.height)]);
    const [embeddedLeft] = await destDoc.embedPages([leftPage]);
    destPage.drawPage(embeddedLeft, { x: 0, y: 0, width: leftSize.width, height: leftSize.height });

    const leftPageNum = `${index + 1}`;
    destPage.drawText(leftPageNum, {
      x: leftSize.width / 2 - font.widthOfTextAtSize(leftPageNum, 10) / 2,
      y: 15,
      size: 10,
      font,
      color: rgb(0.3, 0.3, 0.3)
    });

    if (rightPage) {
      const [embeddedRight] = await destDoc.embedPages([rightPage]);
      destPage.drawPage(embeddedRight, { x: leftSize.width, y: 0, width: rightSize.width, height: rightSize.height });
      const rightPageNum = `${index + 2}`;
      destPage.drawText(rightPageNum, {
        x: leftSize.width + rightSize.width / 2 - font.widthOfTextAtSize(rightPageNum, 10) / 2,
        y: 15,
        size: 10,
        font,
        color: rgb(0.3, 0.3, 0.3)
      });
    }

    onProgress?.(Math.min(100, Math.round(((index + 2) / srcPages.length) * 100)));
  }

  return exactArrayBuffer(await destDoc.save());
}

export async function applyBoth(buffer: ArrayBuffer, preset: ColorPreset, onProgress?: (progress: number) => void): Promise<ArrayBuffer> {
  const tintedBuffer = await applyColorTint(buffer, preset, (progress) => onProgress?.(Math.round(progress * 0.5)));
  return applyBookLayout(tintedBuffer, (progress) => onProgress?.(50 + Math.round(progress * 0.5)));
}
