import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { basOlcek, yay } from '../theme/motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Basınca hafifçe içe göçen, bırakınca küçük bir sekmeyle dönen dokunma alanı.
 * Kartlarda ve butonlarda Pressable yerine kullan. style bir fonksiyon değil, düz stil olmalı.
 */
export function Basilir({ style, onPressIn, onPressOut, olcek = basOlcek, ...rest }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; olcek?: number }) {
  const s = useSharedValue(1);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <AnimatedPressable
      {...rest}
      style={[style, st]}
      onPressIn={(e) => { s.set(withSpring(olcek, yay.bas)); onPressIn?.(e); }}
      onPressOut={(e) => { s.set(withSpring(1, yay.birak)); onPressOut?.(e); }}
    />
  );
}
