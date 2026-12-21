import type { ComponentRef, RefObject } from 'react';
import { View } from 'react-native';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import { RECEIPT_SIZE } from '@/domain';

export interface SaveReceiptArgs {
  /** The rendered receipt preview (captured on iOS/Android). */
  viewRef: RefObject<ComponentRef<typeof View> | null>;
  /** The receipt SVG (drawn into a canvas on web). */
  svg: string;
  fileName: string;
}

export const RECEIPT_ACTION_LABEL = 'Guardar o compartir';

/** iOS/Android: captures the preview as a PNG and opens the share sheet (Guardar imagen, WhatsApp…). */
export async function saveReceiptImage({ viewRef, fileName }: SaveReceiptArgs): Promise<void> {
  const uri = await captureRef(viewRef, { format: 'png', quality: 1, result: 'tmpfile', fileName, ...RECEIPT_SIZE });
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing not available');
  await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Comprobante FinBank', UTI: 'public.png' });
}
