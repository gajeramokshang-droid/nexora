/**
 * This file is an intentional Expo Router placeholder.
 *
 * The tab bar's center FAB (gold "+" button) is defined in (tabs)/_layout.tsx
 * with `href: null`, which hides it from navigation but requires a physical
 * route file to exist. The actual quick-action UI is rendered as a global
 * bottom-sheet modal via `src/components/QuickActionModal.tsx`, mounted in
 * `app/_layout.tsx` and controlled by `AuthContext.quickActionOpen`.
 *
 * Do NOT add screen content here — use QuickActionModal.tsx instead.
 */
import { View } from 'react-native';

export default function QuickActionPlaceholder() {
  return <View />;
}
