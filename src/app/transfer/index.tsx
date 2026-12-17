import { useLocalSearchParams } from 'expo-router';
import { TransferScreen } from '@/screens/TransferScreen';

export default function TransferRoute() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  return <TransferScreen initialFrom={from} />;
}
