import { forwardRef, type ComponentRef } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { RECEIPT_SIZE } from '@/domain';
import { useResponsive } from '@/hooks/useResponsive';
import { AppText, Button } from '../atoms';
import { BottomSheet } from './BottomSheet';

export interface ReceiptSheetProps {
  visible: boolean;
  onClose: () => void;
  /** Receipt SVG rendered with the app fonts. */
  svg: string;
  actionLabel: string;
  saving?: boolean;
  onSave: () => void;
}

/** Preview of the stylised receipt with the action that saves it as an image. */
export const ReceiptSheet = forwardRef<ComponentRef<typeof View>, ReceiptSheetProps>(function ReceiptSheet({ visible, onClose, svg, actionLabel, saving, onSave }, ref) {
  const { width, maxWidth, gutter } = useResponsive();
  const previewWidth = Math.min(Math.min(width, maxWidth) - gutter * 2 - 40, 340);
  const previewHeight = (previewWidth * RECEIPT_SIZE.height) / RECEIPT_SIZE.width;
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Tu comprobante"
      testID="receipt-sheet"
      footer={<Button label={actionLabel} icon="download" loading={saving} onPress={onSave} fullWidth testID="save-receipt" />}
    >
      <View style={{ alignItems: 'center', gap: 12 }}>
        <View
          ref={ref}
          collapsable={false}
          style={{ width: previewWidth, height: previewHeight, borderRadius: 16, overflow: 'hidden' }}
          accessible
          accessibilityRole="image"
          accessibilityLabel="Vista previa del comprobante"
          testID="receipt-preview"
        >
          <SvgXml xml={svg} width={previewWidth} height={previewHeight} />
        </View>
        <AppText variant="caption" tone="muted" align="center">
          Se guarda como imagen, lista para compartir.
        </AppText>
      </View>
    </BottomSheet>
  );
});
