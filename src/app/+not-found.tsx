import { router } from 'expo-router';
import { Screen, StateView } from '@/components/organisms';

export default function NotFound() {
  return (
    <Screen hero>
      <StateView illustration="empty" title="Esta pantalla no existe" body="Puede que el enlace esté mal." actionLabel="Ir al inicio" onAction={() => router.replace('/')} />
    </Screen>
  );
}
