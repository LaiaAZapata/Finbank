import { Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

/**
 * Asks for Face ID / fingerprint when the device has it enrolled. On web, simulators
 * without enrolment or Expo Go limitations it resolves true so the demo stays usable.
 */
export async function confirmWithBiometrics(promptMessage: string): Promise<boolean> {
  if (Platform.OS === 'web') return true;
  try {
    const [hasHardware, enrolled] = await Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()]);
    if (!hasHardware || !enrolled) return true;
    const result = await LocalAuthentication.authenticateAsync({ promptMessage, cancelLabel: 'Cancelar', fallbackLabel: 'Usar PIN' });
    return result.success;
  } catch {
    return true;
  }
}
