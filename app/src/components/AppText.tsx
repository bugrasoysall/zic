import { Text, type TextProps } from 'react-native';
import { color, type TypeName, type as typeStyles } from '../theme';

type Props = TextProps & {
  variant?: TypeName;
  tone?: keyof typeof color;
};

/** Tüm metinler bundan geçer: Mor Sis metin stili + renk. */
export function AppText({ variant = 'Body/M', tone = 'text', style, ...rest }: Props) {
  return <Text {...rest} style={[typeStyles[variant], { color: color[tone] }, style]} />;
}
