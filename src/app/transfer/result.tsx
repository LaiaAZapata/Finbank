import { useLocalSearchParams } from 'expo-router';
import { TransferResultScreen } from '@/screens/TransferResultScreen';

export default function TransferResultRoute() {
  const { status, id, kind, message } = useLocalSearchParams<{ status: string; id?: string; kind?: string; message?: string }>();
  return <TransferResultScreen status={status === 'success' ? 'success' : 'error'} id={id} kind={kind} message={message} />;
}
