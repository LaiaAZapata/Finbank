import { StyleSheet, View } from 'react-native';
import { errorCopy, toAppError } from '@/data/errors';
import { useResponsive } from '@/hooks/useResponsive';
import { AppText, Button, Illustration, type IllustrationName } from '../atoms';

export interface StateViewProps {
  illustration: IllustrationName;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  testID?: string;
}

/** Empty, offline and error states share one layout with a brand illustration. */
export function StateView({ illustration, title, body, actionLabel, onAction, testID }: StateViewProps) {
  const { compact } = useResponsive();
  return (
    <View style={styles.wrap} testID={testID} accessibilityLiveRegion="polite">
      <Illustration name={illustration} width={compact ? 190 : 250} />
      <AppText variant="h2" align="center" accessibilityRole="header">
        {title}
      </AppText>
      {body ? (
        <AppText tone="muted" align="center" style={styles.body}>
          {body}
        </AppText>
      ) : null}
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} icon="refresh" variant="secondary" /> : null}
    </View>
  );
}

export function ErrorState({ error, onRetry, testID }: { error: unknown; onRetry?: () => void; testID?: string }) {
  const e = toAppError(error);
  const copy = errorCopy(e);
  return (
    <StateView
      testID={testID ?? 'error-state'}
      illustration={e.kind === 'network' || e.kind === 'timeout' ? 'offline' : 'error'}
      title={copy.title}
      body={copy.body}
      actionLabel={onRetry ? 'Reintentar' : undefined}
      onAction={onRetry}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 28, paddingHorizontal: 16 },
  body: { maxWidth: 320 },
});
