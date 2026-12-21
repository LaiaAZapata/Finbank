import type { ComponentRef, RefObject } from 'react';
import { View } from 'react-native';
import { RECEIPT_SIZE } from '@/domain';

export interface SaveReceiptArgs {
  viewRef: RefObject<ComponentRef<typeof View> | null>;
  svg: string;
  fileName: string;
}

export const RECEIPT_ACTION_LABEL = 'Descargar imagen';

/** Web: draws the receipt SVG into a canvas and downloads it as a PNG. */
export async function saveReceiptImage({ svg, fileName }: SaveReceiptArgs): Promise<void> {
  const svgUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image();
    const loaded = new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Could not render the receipt'));
    });
    img.src = svgUrl;
    await loaded;

    const canvas = document.createElement('canvas');
    canvas.width = RECEIPT_SIZE.width;
    canvas.height = RECEIPT_SIZE.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not available');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('Could not export the receipt');
    const pngUrl = URL.createObjectURL(png);
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `${fileName}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
