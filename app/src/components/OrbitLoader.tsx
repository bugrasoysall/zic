import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { color } from '../theme';

/**
 * Hesaplanıyor ekranındaki yörünge çizimi (Figma "Yörünge", 200×200).
 * Sarı yay ve noktası 6 saniyede bir tur döner; "Hareketi azalt" açıksa durur.
 */
export function OrbitLoader({ size = 200 }: { size?: number }) {
  const [spin] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce || cancelled) return;
      loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 6000, easing: Easing.linear, useNativeDriver: true }));
      loop.start();
    });
    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [spin]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={{ width: size, height: size }} accessibilityRole="image" accessibilityLabel="Harita hesaplanıyor">
      <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
        <Circle cx={100} cy={100} r={94} stroke={color.line} strokeWidth={1.5} />
        <Circle cx={100} cy={100} r={64} stroke={color.line} strokeWidth={1.5} />
        <Circle cx={100} cy={100} r={34} stroke={color.line} strokeWidth={1.5} />
        <Path d="M36 100 A64 64 0 0 1 64 47" stroke={color.accent2} strokeWidth={5} strokeLinecap="round" />
        <Circle cx={64} cy={47} r={5} fill={color.accent2} />
        <Circle cx={100} cy={134} r={4} fill={color.text} />
        <Circle cx={100} cy={100} r={5} fill={color.accent} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate }] }]} pointerEvents="none">
        <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
          <Path d="M100 6 A94 94 0 0 1 190 74" stroke={color.accent} strokeWidth={5} strokeLinecap="round" />
          <Circle cx={190} cy={74} r={7} fill={color.accent} />
        </Svg>
      </Animated.View>
    </View>
  );
}
