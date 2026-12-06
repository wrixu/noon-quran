import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, StyleProp, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../constants/theme';

interface NeumorphicButtonProps {
  onPress: () => void;
  size?: number;
  isAmber?: boolean;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  active?: boolean;
}

export const NeumorphicButton: React.FC<NeumorphicButtonProps> = ({
  onPress,
  size = 52,
  isAmber = false,
  children,
  style,
  active = false,
}) => {
  const radius = size / 2;

  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    } catch {}
    onPress();
  };

  if (isAmber) {
    return (
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.82}
        style={[
          styles.amberWrapper,
          {
            width: size,
            height: size,
            borderRadius: radius,
          },
          style,
        ]}
      >
        <LinearGradient
          colors={['#FFA726', '#F57C00', '#E65100']}
          start={{ x: 0.1, y: 0.1 }}
          end={{ x: 0.9, y: 0.9 }}
          style={[
            styles.gradientCircle,
            {
              width: size,
              height: size,
              borderRadius: radius,
            },
          ]}
        >
          {children}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      style={[
        styles.darkButton,
        {
          width: size,
          height: size,
          borderRadius: radius,
          borderColor: active ? COLORS.amberGlow : 'rgba(51, 65, 85, 0.65)',
        },
        style,
      ]}
    >
      <LinearGradient
        colors={['#1E293B', '#151F2E', '#0E1724']}
        style={[
          styles.gradientCircle,
          {
            width: size - 2,
            height: size - 2,
            borderRadius: radius,
          },
        ]}
      >
        {children}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  darkButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1.2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
  amberWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F5A623',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 18,
    elevation: 14,
  },
  gradientCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
