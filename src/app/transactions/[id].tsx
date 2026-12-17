import { useLocalSearchParams } from 'expo-router';
import { TransactionDetailScreen } from '@/screens/TransactionDetailScreen';

export default function TransactionRoute() {
  const { id, accountId } = useLocalSearchParams<{ id: string; accountId?: string }>();
  return <TransactionDetailScreen id={id} accountId={accountId} />;
}
