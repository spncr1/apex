import { useWindowDimensions } from 'react-native';

import { spacing } from '../../theme/tokens';
import { useDesktopLayout } from '../../theme/useDesktopLayout';

// Match the space Iron Man occupies on Home at each screen width.
export function useIronManArtworkSize() {
  const { width } = useWindowDimensions();
  const desktop = useDesktopLayout();
  return desktop
    ? { width: 550, height: 408 }
    : { width: Math.max(0, (width - spacing.lg * 2) * 0.8), height: 225 };
}
