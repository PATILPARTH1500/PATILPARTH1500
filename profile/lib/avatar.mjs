import sharp from "sharp";

/**
 * Crops the portrait tightly to head & upper shoulders and outputs a high-contrast
 * editorial monochrome JPEG data URI for embedding in the architectural hero card.
 */
export async function buildPortraitDataUri(imagePath, width = 320, height = 340) {
  const meta = await sharp(imagePath).metadata();
  const imgW = meta.width || 768;
  const imgH = meta.height || 1024;

  // Tightly frame Parth's head & upper shoulders (cropping out left background racks)
  const cropW = Math.round(imgW * 0.59);
  const cropH = Math.round(imgH * 0.47);
  const left = Math.max(0, Math.min(imgW - cropW, Math.round(imgW * 0.35)));
  const top = Math.max(0, Math.min(imgH - cropH, Math.round(imgH * 0.19)));

  const buf = await sharp(imagePath)
    .extract({ left, top, width: cropW, height: cropH })
    .resize(width, height, { fit: "cover", position: "top", kernel: sharp.kernel.lanczos3 })
    .grayscale()
    .linear(1.16, -14)
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();

  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}
