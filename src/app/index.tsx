import { Redirect } from 'expo-router';
import { useSessionStore } from '@/state';

/** Entry point: signed in → Home, otherwise the welcome / FinToken flow. */
export default function Index() {
  const signedIn = useSessionStore((s) => !!s.profileId);
  return <Redirect href={signedIn ? '/home' : '/welcome'} />;
}
