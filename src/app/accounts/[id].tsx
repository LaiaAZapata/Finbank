import { useLocalSearchParams } from 'expo-router';
import { MovementsScreen } from '@/screens/MovementsScreen';

export default function AccountMovementsRoute() {
  const { id, cardId } = useLocalSearchParams<{ id: string; cardId?: string }>();
  return <MovementsScreen accountId={id} cardId={cardId} />;
}
