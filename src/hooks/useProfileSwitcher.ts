import { useState } from 'react';
import type { ProfileSwitcherSheetProps } from '@/components/organisms';
import { useProfileId, useProfiles, useSessionStore, useTransferDraft } from '@/state';

/**
 * Wires the profile switcher sheet to the session: lists the profiles, marks the active one
 * and, on pick, changes the active profile and drops any half-written transfer from the old one.
 * Every query is keyed by profile id, so screens refetch (or read cache) for the new profile.
 */
export function useProfileSwitcher() {
  const [visible, setVisible] = useState(false);
  const activeId = useProfileId();
  const profiles = useProfiles();
  const switchProfile = useSessionStore((s) => s.switchProfile);
  const resetDraft = useTransferDraft((s) => s.reset);

  const sheetProps: ProfileSwitcherSheetProps = {
    visible,
    onClose: () => setVisible(false),
    profiles: profiles.data,
    activeId,
    loading: profiles.isLoading,
    error: profiles.isError ? profiles.error : undefined,
    onRetry: () => void profiles.refetch(),
    onSelect: (id) => {
      if (id !== activeId) {
        switchProfile(id);
        resetDraft();
      }
      setVisible(false);
    },
  };

  return { open: () => setVisible(true), sheetProps };
}
