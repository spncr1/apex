import {
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { colors } from '../theme/tokens';
import { ChamferedSurface } from './ChamferedSurface';

export function ChamferedTextInput({
  frameStyle,
  fill = colors.surface,
  stroke = colors.border,
  style,
  ...props
}: TextInputProps & {
  frameStyle?: StyleProp<ViewStyle>;
  fill?: string;
  stroke?: string;
}) {
  return (
    <View style={[styles.frame, frameStyle]}>
      <ChamferedSurface fill={fill} stroke={stroke} />
      <TextInput {...props} style={[styles.input, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { position: 'relative', zIndex: 0, minWidth: 0 },
  input: {
    position: 'relative',
    zIndex: 1,
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderRadius: 0,
  },
});
