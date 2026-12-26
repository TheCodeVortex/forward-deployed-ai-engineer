import { useSyncExternalStore } from 'react';

import { getProgress, getServerProgress, subscribe, type Progress } from '~/lib/progress';

/** Reader progress for React islands. Renders as "nothing done" on the server. */
export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getProgress, getServerProgress);
}
