import { useColorScheme } from 'react-native';
import { Colors, type ColorScheme } from '@/constants/theme';

export function useTheme() {
  const scheme = (useColorScheme() ?? 'light') as ColorScheme;
  return { colors: Colors[scheme], scheme };
}
